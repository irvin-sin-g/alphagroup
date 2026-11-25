package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.Categoria;
import mx.alphagroup.inventario.entity.Producto;
import java.math.BigDecimal;

public record ProductoResponse(Long id, String nombre, Long categoriaId, String categoria, Integer cantidad,
                               BigDecimal costoUnitario, BigDecimal precioVenta, Integer stockMinimo,
                               String estadoStock) {

    public static ProductoResponse from(Producto p) {
        Categoria c = p.getCategoria();
        return new ProductoResponse(p.getId(), p.getNombre(), c != null ? c.getId() : null,
                c != null ? c.getNombre() : null, p.getCantidad(),
                p.getCostoUnitario(), p.getPrecioVenta(), p.getStockMinimo(), p.getEstadoStock());
    }
}
