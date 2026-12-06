package alpha.sistemaweb.service.impl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.HashMap;
import java.util.TreeMap;
import java.math.BigDecimal;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.DetalleVentaRequest;
import alpha.sistemaweb.dto.DetalleVentaResponse;
import alpha.sistemaweb.dto.VentaRequest;
import alpha.sistemaweb.dto.VentaResponse;
import alpha.sistemaweb.model.DetalleVenta;
import alpha.sistemaweb.model.Venta;
import alpha.sistemaweb.repository.VentaRepository;
import alpha.sistemaweb.service.VentaService;
import alpha.sistemaweb.service.InventarioVenta;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VentaServiceImpl implements VentaService {

    private final VentaRepository ventaRepository;
    private final InventarioVenta inventario;

    @Override
    @Transactional
    public VentaResponse registrar(
            VentaRequest request) {

        Venta venta = Venta.builder()
                .fecha(LocalDateTime.now())
                .metodoPago(request.getMetodoPago())
                .total(0)
                .detalles(new ArrayList<>())
                .build();

        var cantidades = new TreeMap<Long, Integer>();
        var preciosEsperados = new HashMap<Long, BigDecimal>();
        for (DetalleVentaRequest item : request.getProductos()) {
            if (item.getCantidad() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La cantidad debe ser positiva");
            }
            try {
                cantidades.merge(item.getProductoId(), item.getCantidad(), Math::addExact);
            } catch (ArithmeticException error) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cantidad fuera de rango");
            }
            if (item.getPrecioEsperado() != null) {
                var anterior = preciosEsperados.putIfAbsent(item.getProductoId(), item.getPrecioEsperado());
                if (anterior != null && anterior.compareTo(item.getPrecioEsperado()) != 0) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Precios inconsistentes para el mismo producto");
                }
            }
        }

        var articulos = new ArrayList<InventarioVenta.Articulo>();
        var total = BigDecimal.ZERO;
        for (var linea : cantidades.entrySet()) {
            long id = linea.getKey();
            int unidades = linea.getValue();
            var articulo = inventario.bloquear(id).orElseThrow(() ->
                    new ResponseStatusException(HttpStatus.CONFLICT, "Un producto ya no está disponible para venta"));
            var precioEsperado = preciosEsperados.get(id);
            if (precioEsperado != null && precioEsperado.compareTo(articulo.precio()) != 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Cambió el precio de " + articulo.nombre());
            }
            if (articulo.existencia() < unidades) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Existencia insuficiente para " + articulo.nombre());
            }
            articulos.add(articulo);
            var subtotal = articulo.precio().multiply(BigDecimal.valueOf(unidades));
            total = total.add(subtotal);
            venta.getDetalles().add(DetalleVenta.builder().venta(venta).inventarioProductoId(id)
                    .nombreProducto(articulo.nombre()).cantidad(unidades)
                    .precioUnitario(articulo.precio().doubleValue()).subtotal(subtotal.doubleValue()).build());
        }

        venta.setTotal(total.doubleValue());
        Venta guardada = ventaRepository.save(venta);
        var autenticacion = SecurityContextHolder.getContext().getAuthentication();
        String correo = autenticacion == null ? null : autenticacion.getName();
        for (var articulo : articulos) {
            inventario.descontar(articulo, cantidades.get(articulo.id()), guardada.getId(), guardada.getFecha(), correo);
        }

        return convertirAResponse(guardada);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VentaResponse> obtenerTodas() {

        return ventaRepository
                .findAllByOrderByFechaDesc()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public VentaResponse obtenerPorId(Long id) {

        Venta venta = ventaRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Venta no encontrada"));

        return convertirAResponse(venta);
    }

    private VentaResponse convertirAResponse(
            Venta venta) {

        List<DetalleVentaResponse> detalles =
                venta.getDetalles()
                        .stream()
                        .map(this::convertirDetalle)
                        .toList();

        return VentaResponse.builder()
                .id(venta.getId())
                .fecha(venta.getFecha())
                .metodoPago(venta.getMetodoPago())
                .total(venta.getTotal())
                .detalles(detalles)
                .build();
    }

    private DetalleVentaResponse convertirDetalle(
            DetalleVenta detalle) {

        return DetalleVentaResponse.builder()
                .id(detalle.getId())
                .productoId(
                        detalle.getInventarioProductoId() != null
                                ? detalle.getInventarioProductoId() : detalle.getProducto().getId())
                .nombreProducto(
                        detalle.getNombreProducto())
                .cantidad(detalle.getCantidad())
                .precioUnitario(
                        detalle.getPrecioUnitario())
                .subtotal(detalle.getSubtotal())
                .build();
    }
}
