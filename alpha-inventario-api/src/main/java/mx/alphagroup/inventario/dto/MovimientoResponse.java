package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.MovimientoInventario;
import mx.alphagroup.inventario.entity.TipoMovimiento;
import java.time.LocalDateTime;

public record MovimientoResponse(Long id, Long productoId, String producto, TipoMovimiento tipo, Integer cantidad,
                                 Integer stockResultante, LocalDateTime fecha, String usuario, String motivo) {

    public static MovimientoResponse from(MovimientoInventario m) {
        return new MovimientoResponse(m.getId(), m.getProducto().getId(), m.getProducto().getNombre(), m.getTipo(),
                m.getCantidad(), m.getStockResultante(), m.getFecha(), m.getUsuarioCorreo(), m.getMotivo());
    }
}
