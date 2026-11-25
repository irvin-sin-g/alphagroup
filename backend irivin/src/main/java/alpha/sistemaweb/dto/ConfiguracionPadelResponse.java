package alpha.sistemaweb.dto;

import java.time.LocalTime;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ConfiguracionPadelResponse {

    private Long id;

    private double tarifaDia;

    private double tarifaNoche;

    private double precioPala;

    private double precioPaquetePelotas;

    private LocalTime horaApertura;

    private LocalTime horaCambioTarifa;

    private LocalTime horaCierre;
}