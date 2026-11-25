package alpha.sistemaweb.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReservaPadelRequest {

    @NotNull(
        message = "Selecciona un cliente"
    )
    private Long clienteId;

    @NotNull(
        message = "Selecciona una cancha"
    )
    private Long canchaId;

    @NotNull(
        message = "Selecciona la fecha"
    )
    private LocalDate fecha;

    @NotNull(
        message = "Selecciona la hora de inicio"
    )
    private LocalTime horaInicio;

    @NotNull(
        message = "Selecciona la hora de fin"
    )
    private LocalTime horaFin;

    @Min(
        value = 0,
        message = "La cantidad de palas no puede ser negativa"
    )
    private int cantidadPalas;

    @Min(
        value = 0,
        message = "La cantidad de paquetes de pelotas no puede ser negativa"
    )
    private int paquetesPelotas;
}