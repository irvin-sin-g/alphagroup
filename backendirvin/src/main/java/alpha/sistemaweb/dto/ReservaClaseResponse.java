package alpha.sistemaweb.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.OrigenReservaClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ReservaClaseResponse {

    private Long id;

    private Long clienteId;

    private String nombreCliente;

    private Long sesionId;

    private Long grupoId;

    private String nombreGrupo;

    private TipoServicioReserva tipoServicio;

    private LocalDate fecha;

    private LocalTime horaInicio;

    private LocalTime horaFin;

    private String nombreInstructor;

    private EstadoReserva estado;

    private OrigenReservaClase origen;
}