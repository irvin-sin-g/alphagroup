package alpha.sistemaweb.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ClienteRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(
        max = 100,
        message = "El nombre no puede superar los 100 caracteres"
    )
    private String nombre;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(
        max = 100,
        message = "Los apellidos no pueden superar los 100 caracteres"
    )
    private String apellidos;

    @Size(
        max = 30,
        message = "El teléfono no puede superar los 30 caracteres"
    )
    @Pattern(
        regexp = "^$|^\\+[1-9]\\d{6,14}$",
        message = "El teléfono debe incluir la lada internacional"
    )
    private String telefono;

    @Email(message = "El correo electrónico no tiene un formato válido")
    @Size(
        max = 100,
        message = "El correo no puede superar los 100 caracteres"
    )
    private String correo;

    @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres")
    private String password;
}