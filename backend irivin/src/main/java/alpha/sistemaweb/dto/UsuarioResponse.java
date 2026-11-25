package alpha.sistemaweb.dto;

import alpha.sistemaweb.model.Rol;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UsuarioResponse {

    private Long id;

    private String nombre;

    private String correo;

    private Rol rol;

    private boolean activo;

    private Long clienteId;

    private String clienteNombre;
}