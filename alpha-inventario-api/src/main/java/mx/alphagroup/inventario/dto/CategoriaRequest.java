package mx.alphagroup.inventario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Cuerpo para crear una categoría del inventario. esDeVenta=false para categorías de control. */
public record CategoriaRequest(
        @NotBlank @Size(max = 60) String nombre,
        Boolean esDeVenta,
        @Size(max = 120) String descripcion) {
}
