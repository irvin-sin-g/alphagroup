package alpha.sistemaweb.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import alpha.sistemaweb.model.EstadoReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ReservaPadelResponse {

    private Long id;

    private Long clienteId;

    private String nombreCliente;

    private Long canchaId;

    private String nombreCancha;

    private LocalDate fecha;

    private LocalTime horaInicio;

    private LocalTime horaFin;

    private int cantidadPalas;

    private int paquetesPelotas;

    private double precioCancha;

    private double precioExtras;

    private double total;

    private EstadoReserva estado;
}