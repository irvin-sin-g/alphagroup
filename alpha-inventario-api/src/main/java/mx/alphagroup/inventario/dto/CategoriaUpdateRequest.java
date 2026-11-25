package mx.alphagroup.inventario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Cuerpo para editar una categoría existente. El tipo (venta / control) no se cambia una vez creada. */
public record CategoriaUpdateRequest(
        @NotBlank @Size(max = 60) String nombre,
        @Size(max = 120) String descripcion) {
}
