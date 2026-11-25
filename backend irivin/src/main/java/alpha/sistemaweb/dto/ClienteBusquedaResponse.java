package alpha.sistemaweb.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ClienteBusquedaResponse {

    private Long id;

    private String nombre;

    private String apellidos;

    private String telefono;

    private String correo;

    private boolean tieneFoto;
}