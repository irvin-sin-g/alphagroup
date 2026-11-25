package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.Producto;

/** RF-15. nivel: AGOTADO o BAJO. */
public record AlertaStockResponse(Long productoId, String nombre, Integer cantidad, Integer stockMinimo, String nivel) {

    public static AlertaStockResponse from(Producto p) {
        return new AlertaStockResponse(p.getId(), p.getNombre(), p.getCantidad(), p.getStockMinimo(), p.getEstadoStock());
    }
}
