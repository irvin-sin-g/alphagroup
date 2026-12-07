package mx.alphagroup.inventario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/** Formulario de ingreso de un menor a guardería. */
public record GuarderiaIngresoRequest(
        @NotNull LocalDateTime fechaHoraIngreso,
        @NotBlank @Size(max = 120) String nombreMenor,
        @NotBlank @Size(max = 120) String nombreEntrega,
        @NotBlank @Size(max = 120) String nombreRecoge) {
}
