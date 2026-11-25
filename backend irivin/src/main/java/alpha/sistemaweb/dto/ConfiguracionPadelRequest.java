package alpha.sistemaweb.dto;

import java.time.LocalTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ConfiguracionPadelRequest {

    @Positive(
        message = "La tarifa diurna debe ser mayor a cero"
    )
    private double tarifaDia;

    @Positive(
        message = "La tarifa nocturna debe ser mayor a cero"
    )
    private double tarifaNoche;

    @Positive(
        message = "El precio de la pala debe ser mayor a cero"
    )
    private double precioPala;

    @Positive(
        message = "El precio del paquete de pelotas debe ser mayor a cero"
    )
    private double precioPaquetePelotas;

    @NotNull(
        message = "La hora de apertura es obligatoria"
    )
    private LocalTime horaApertura;

    @NotNull(
        message = "La hora de cambio de tarifa es obligatoria"
    )
    private LocalTime horaCambioTarifa;

    @NotNull(
        message = "La hora de cierre es obligatoria"
    )
    private LocalTime horaCierre;
}