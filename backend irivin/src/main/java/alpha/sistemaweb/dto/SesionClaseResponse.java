package alpha.sistemaweb.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import alpha.sistemaweb.model.EstadoSesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SesionClaseResponse {

    private Long id;

    private Long grupoId;

    private String nombreGrupo;

    private TipoServicioReserva tipoServicio;

    private Long instructorId;

    private String nombreInstructor;

    private LocalDate fecha;

    private LocalTime horaInicio;

    private LocalTime horaFin;

    private int cupoMaximo;

    private long lugaresOcupados;

    private long lugaresDisponibles;

    private EstadoSesionClase estado;
}