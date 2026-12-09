package mx.alphagroup.inventario.service;

import java.math.BigDecimal;

import mx.alphagroup.inventario.dto.AlertaStockResponse;
import mx.alphagroup.inventario.dto.ProductoCreateRequest;
import mx.alphagroup.inventario.dto.ProductoEliminado;
import mx.alphagroup.inventario.dto.ProductoResponse;
import mx.alphagroup.inventario.dto.ProductoUpdateRequest;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.entity.MovimientoInventario;
import mx.alphagroup.inventario.entity.Producto;
import mx.alphagroup.inventario.entity.TipoMovimiento;
import mx.alphagroup.inventario.entity.Categoria;
import mx.alphagroup.inventario.repository.CategoriaRepository;
import mx.alphagroup.inventario.repository.MovimientoRepository;
import mx.alphagroup.inventario.repository.ProductoRepository;
import mx.alphagroup.inventario.security.CentralUserPrincipal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final MovimientoRepository movimientoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoService(ProductoRepository productoRepository, MovimientoRepository movimientoRepository,
                           CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.movimientoRepository = movimientoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    /** RF-01 / RF-05: consulta del inventario, con búsqueda opcional por nombre. */
    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(String texto) {
        List<Producto> productos = (texto == null || texto.isBlank())
                ? productoRepository.findByActivoTrueOrderByNombreAsc()
                : productoRepository.findByActivoTrueAndNombreContainingIgnoreCaseOrderByNombreAsc(texto.trim());
        return productos.stream().map(ProductoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return ProductoResponse.from(buscarActivo(id));
    }

    /** RF-02: alta de producto. Si trae existencias, deja constancia con un movimiento de ENTRADA. */
    @Transactional
    public ProductoResponse crear(ProductoCreateRequest r, CentralUserPrincipal actor) {
        validarStockMinimo(r.precioVenta(), r.stockMinimo());
        String nombre = r.nombre().trim();
        if (productoRepository.existsByNombreIgnoreCase(nombre)) {
            throw new NegocioException(HttpStatus.CONFLICT,
                    "Ya existe un producto llamado '" + nombre + "' (puede estar dado de baja).");
        }
        Categoria categoria = buscarCategoria(r.categoriaId());
        Producto p = productoRepository.save(new Producto(nombre, categoria, r.cantidad(),
                r.costoUnitario(), precioVenta(r.precioVenta()), r.stockMinimo()));
        if (r.cantidad() > 0) {
            movimientoRepository.save(new MovimientoInventario(p, TipoMovimiento.ENTRADA, r.cantidad(),
                    p.getCantidad(), "Alta inicial del producto", actor == null ? null : actor.getId(), actor == null ? null : actor.getCorreo()));
        }
        return ProductoResponse.from(p);
    }

    /** RF-03 y RF-16 (el stock mínimo se configura aquí). */
    @Transactional
    public ProductoResponse actualizar(Long id, ProductoUpdateRequest r) {
        Producto p = buscarActivo(id);
        validarStockMinimo(r.precioVenta(), r.stockMinimo());
        String nombre = r.nombre().trim();
        if (productoRepository.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw new NegocioException(HttpStatus.CONFLICT, "Ya existe otro producto llamado '" + nombre + "'.");
        }
        p.setNombre(nombre);
        p.setCategoria(buscarCategoria(r.categoriaId()));
        p.setCostoUnitario(r.costoUnitario());
        p.setPrecioVenta(precioVenta(r.precioVenta()));
        p.setStockMinimo(r.stockMinimo());
        return ProductoResponse.from(p);
    }

    private void validarStockMinimo(BigDecimal precio, Integer stockMinimo) {
        if (precio != null && precio.signum() > 0 && (stockMinimo == null || stockMinimo < 1)) {
            throw new NegocioException(HttpStatus.BAD_REQUEST,
                    "Indica un stock mínimo de al menos 1 para los productos con precio.");
        }
    }

    private BigDecimal precioVenta(BigDecimal precio) {
        return precio == null ? BigDecimal.ZERO : precio;
    }

    /** Motivos válidos al eliminar un producto. */
    public static final String MOTIVO_DANADO = "DANADO";
    public static final String MOTIVO_EXTRAVIADO = "EXTRAVIADO";

    /** Los artículos con precio y los de categorías de venta se desactivan. */
    @Transactional
    public void darDeBaja(Long id, String motivo) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND, "El producto " + id + " no existe."));
        boolean esDeVenta = p.getPrecioVenta().signum() > 0
                || p.getCategoria() == null || p.getCategoria().isEsDeVenta();
        if (!esDeVenta) {
            eliminarFisicamente(p);
            return;
        }
        String motivoLimpio = motivo == null ? "" : motivo.trim().toUpperCase();
        if (!motivoLimpio.isEmpty() && !motivoLimpio.equals(MOTIVO_DANADO) && !motivoLimpio.equals(MOTIVO_EXTRAVIADO)) {
            throw new NegocioException(HttpStatus.BAD_REQUEST,
                    "El motivo de eliminación debe ser DANADO o EXTRAVIADO.");
        }
        p.setActivo(false);
        p.setMotivoBaja(motivoLimpio.isEmpty() ? null : motivoLimpio);
        p.setFechaBaja(java.time.LocalDateTime.now());
    }

    /** Borrado físico de un producto de categoría de control. No permitido si ya tiene
     *  movimientos en la bitácora: se perdería el histórico del inventario. */
    private void eliminarFisicamente(Producto p) {
        if (movimientoRepository.existsByProductoId(p.getId())) {
            throw new NegocioException(HttpStatus.CONFLICT,
                    "El producto '" + p.getNombre() + "' tiene movimientos registrados en la bitácora "
                            + "y no se puede eliminar físicamente.");
        }
        productoRepository.delete(p);
    }

    /** RF-15: productos agotados o en/por debajo del mínimo. */
    @Transactional(readOnly = true)
    public List<AlertaStockResponse> alertasStockBajo() {
        return productoRepository.findStockBajo().stream().map(AlertaStockResponse::from).toList();
    }

    /** Listado de productos desactivados (status 0), con búsqueda opcional por nombre. */
    @Transactional(readOnly = true)
    public List<ProductoResponse> listarInactivos(String texto) {
        List<Producto> productos = (texto == null || texto.isBlank())
                ? productoRepository.findByActivoFalseOrderByNombreAsc()
                : productoRepository.findByActivoFalseAndNombreContainingIgnoreCaseOrderByNombreAsc(texto.trim());
        return productos.stream().map(ProductoResponse::from).toList();
    }

    /** Reactivación de un producto desactivado (status 0 → 1). Solo aplica a productos de venta,
     *  que son los únicos que llevan el status activo/inactivo (indicación del asesor). */
    @Transactional
    public ProductoResponse reactivar(Long id) {
        Producto p = productoRepository.findByIdAndActivoFalse(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND,
                        "El producto " + id + " no está desactivado."));
        p.setActivo(true);
        p.setMotivoBaja(null);
        p.setFechaBaja(null);
        return ProductoResponse.from(p);
    }

    /** Productos eliminados (baja lógica) dentro de un rango de fechas, para el reporte. */
    @Transactional(readOnly = true)
    public List<ProductoEliminado> eliminadosEntre(java.time.LocalDateTime desde, java.time.LocalDateTime hasta) {
        return productoRepository.findByActivoFalseAndFechaBajaGreaterThanEqualAndFechaBajaLessThanOrderByFechaBajaDesc(desde, hasta)
                .stream().map(ProductoEliminado::from).toList();
    }

    private Producto buscarActivo(Long id) {
        return productoRepository.findByIdAndActivoTrue(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND, "El producto " + id + " no existe."));
    }

    /** Resuelve la categoría por id; null = sin categoría (Products de venta sin subcategoría). */
    private Categoria buscarCategoria(Long id) {
        if (id == null) return null;
        return categoriaRepository.findByIdAndActivaTrue(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND,
                        "La categoría " + id + " no existe o fue eliminada."));
    }

}
