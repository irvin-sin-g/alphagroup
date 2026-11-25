package alpha.sistemaweb.dto;

import java.time.LocalDate;

import alpha.sistemaweb.model.TipoServicioReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ClientePlanReservaResponse {

    private Long id;

    private Long clienteId;

    private String nombreCliente;

    private Long planId;

    private String nombrePlan;

    private TipoServicioReserva tipoServicio;

    private LocalDate fechaInicio;

    private LocalDate fechaFin;

    private double precioPagado;

    private Integer cantidadClases;

    private long clasesReservadas;

    private Integer clasesDisponibles;

    private String estado;
}