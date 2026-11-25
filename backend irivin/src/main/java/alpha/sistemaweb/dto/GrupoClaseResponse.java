package alpha.sistemaweb.dto;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Set;

import alpha.sistemaweb.model.TipoServicioReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GrupoClaseResponse {

    private Long id;

    private TipoServicioReserva tipoServicio;

    private String nombre;

    private Long instructorId;

    private String nombreInstructor;

    private Set<DayOfWeek> diasSemana;

    private LocalTime horaInicio;

    private LocalTime horaFin;

    private int cupoMaximo;

    private LocalDate fechaInicio;

    private LocalDate fechaFin;

    private boolean activo;
}