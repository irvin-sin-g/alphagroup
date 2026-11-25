package alpha.sistemaweb.dto;


import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MembresiaRequest {

    @NotBlank(message = "El nombre de la membresía es obligatorio")
    @Size(max = 50, message = "El nombre no puede superar los 50 caracteres")
    private String nombre;

    @Min(value = 1, message = "La duración debe ser de al menos 1 día")
    private int duracionDias;

    @Positive(message = "El precio debe ser mayor a 0")
    private double precio;

    @Size(max = 255, message = "La descripción no puede superar los 255 caracteres")
    private String descripcion;
}