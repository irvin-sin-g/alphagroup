package mx.alphagroup.inventario.service;

import mx.alphagroup.inventario.dto.MovimientoRequest;
import mx.alphagroup.inventario.dto.MovimientoResponse;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.entity.MovimientoInventario;
import mx.alphagroup.inventario.entity.Producto;
import mx.alphagroup.inventario.entity.TipoMovimiento;
import mx.alphagroup.inventario.repository.MovimientoRepository;
import mx.alphagroup.inventario.repository.ProductoRepository;
import mx.alphagroup.inventario.security.CentralUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MovimientoService {

    private final ProductoRepository productoRepository;
    private final MovimientoRepository movimientoRepository;
    public MovimientoService(ProductoRepository productoRepository, MovimientoRepository movimientoRepository) {
        this.productoRepository = productoRepository;
        this.movimientoRepository = movimientoRepository;
    }

    /** RF-06: entradas (recepción de proveedor) y salidas (retiros, mermas por daño/caducidad/otro) actualizan el stock al instante. */
    @Transactional
    public MovimientoResponse registrar(MovimientoRequest r, CentralUserPrincipal actor) {
        if (r.tipo() == TipoMovimiento.SALIDA_VENTA) {
            throw new NegocioException(HttpStatus.BAD_REQUEST,
                    "SALIDA_VENTA ya no se usa: registra la salida como MERMA con su motivo.");
        }
        Producto p = productoRepository.findActivoByIdForUpdate(r.productoId())
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND,
                        "El producto " + r.productoId() + " no existe o está dado de baja."));

        if (r.tipo() == TipoMovimiento.MERMA) {
            if (p.getCantidad() < r.cantidad()) {
                throw new NegocioException(HttpStatus.CONFLICT, "La merma (" + r.cantidad()
                        + ") excede la existencia actual (" + p.getCantidad() + ").");
            }
            p.setCantidad(p.getCantidad() - r.cantidad());
        } else {
            p.setCantidad(p.getCantidad() + r.cantidad());
        }

        MovimientoInventario m = movimientoRepository.save(new MovimientoInventario(p, r.tipo(), r.cantidad(),
                p.getCantidad(), r.motivo(), actor.getId(), actor.getCorreo()));
        return MovimientoResponse.from(m);
    }
}
