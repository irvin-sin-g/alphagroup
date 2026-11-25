package alpha.sistemaweb.dto;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Set;

import alpha.sistemaweb.model.TipoServicioReserva;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GrupoClaseRequest {

    @NotNull
    private TipoServicioReserva tipoServicio;

    @NotBlank(
        message = "El nombre del grupo es obligatorio"
    )
    private String nombre;

    @NotNull(
        message = "Selecciona un instructor"
    )
    private Long instructorId;

    @NotEmpty(
        message = "Selecciona al menos un día"
    )
    private Set<DayOfWeek> diasSemana;

    @NotNull
    private LocalTime horaInicio;

    @NotNull
    private LocalTime horaFin;

    @Min(
        value = 1,
        message = "El cupo debe ser mayor a cero"
    )
    private int cupoMaximo;

    @NotNull
    private LocalDate fechaInicio;

    @NotNull
    private LocalDate fechaFin;
}