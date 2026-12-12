package alpha.sistemaweb.dto;

import alpha.sistemaweb.model.Rol;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UsuarioSesionResponse {

    private Long id;

    private String nombre;

    private String correo;

    private Rol rol;

    private Long clienteId;

    private String telefono;
}