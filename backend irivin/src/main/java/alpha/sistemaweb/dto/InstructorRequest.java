package alpha.sistemaweb.dto;

import java.util.Set;

import alpha.sistemaweb.model.TipoServicioReserva;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class InstructorRequest {

    @NotBlank(
        message = "El nombre es obligatorio"
    )
    @Size(max = 100)
    private String nombre;

    @NotBlank(
        message = "Los apellidos son obligatorios"
    )
    @Size(max = 100)
    private String apellidos;

    @Size(max = 30)
    private String telefono;

    @Email(
        message = "El correo no es válido"
    )
    @Size(max = 100)
    private String correo;

    @NotEmpty(
        message = "Selecciona al menos una especialidad"
    )
    private Set<TipoServicioReserva> especialidades;
}