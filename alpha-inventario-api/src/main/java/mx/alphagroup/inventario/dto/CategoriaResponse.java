package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.Categoria;

/** Datos de la categoría tal como se muestran en las tarjetas del inventario. */
public record CategoriaResponse(Long id, String nombre, boolean esDeVenta, String descripcion) {

    public static CategoriaResponse from(Categoria c) {
        return new CategoriaResponse(c.getId(), c.getNombre(), c.isEsDeVenta(), c.getDescripcion());
    }
}
