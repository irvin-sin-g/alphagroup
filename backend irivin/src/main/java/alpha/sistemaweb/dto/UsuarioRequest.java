package alpha.sistemaweb.dto;

import alpha.sistemaweb.model.Rol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UsuarioRequest {

    @NotBlank(
        message = "El nombre es obligatorio"
    )
    @Size(
        max = 120,
        message = "El nombre no puede superar 120 caracteres"
    )
    private String nombre;

    @NotBlank(
        message = "El correo es obligatorio"
    )
    @Email(
        message = "El correo no es válido"
    )
    private String correo;

    @Size(
        min = 8,
        max = 100,
        message = "La contraseña debe contener al menos 8 caracteres"
    )
    private String password;

    @NotNull(
        message = "El rol es obligatorio"
    )
    private Rol rol;

    private Long clienteId;

    private Boolean activo;
}