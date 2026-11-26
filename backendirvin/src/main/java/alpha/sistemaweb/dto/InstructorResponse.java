package alpha.sistemaweb.dto;

import java.util.Set;

import alpha.sistemaweb.model.TipoServicioReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class InstructorResponse {

    private Long id;

    private String nombre;

    private String apellidos;

    private String telefono;

    private String correo;

    private Set<TipoServicioReserva> especialidades;

    private boolean tieneFoto;

    private boolean activo;
}