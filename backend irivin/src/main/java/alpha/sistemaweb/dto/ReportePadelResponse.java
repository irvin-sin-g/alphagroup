package alpha.sistemaweb.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportePadelResponse {

    private long reservaciones;

    private long reservacionesCanceladas;

    private long horasReservadas;

    private double ingresosCancha;

    private double ingresosExtras;

    private double ingresosTotales;

    private long palasRentadas;

    private long paquetesPelotas;

    private List<Cancha> canchas;

    private List<Reserva> detalle;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Cancha {

        private Long id;

        private String nombre;

        private long reservaciones;

        private long horas;

        private double ingresos;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Reserva {

        private Long id;

        private String cliente;

        private String cancha;

        private LocalDate fecha;

        private LocalTime horaInicio;

        private LocalTime horaFin;

        private long horas;

        private int palas;

        private int paquetesPelotas;

        private double total;

        private String estado;
    }
}