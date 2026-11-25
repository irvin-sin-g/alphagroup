package alpha.sistemaweb.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteResumenResponse {

    private double ingresosTotales;

    private double ingresosVentas;

    private double ingresosMembresias;

    private double ingresosPlanesClases;

    private double ingresosPadel;

    private long ventas;

    private long membresiasContratadas;

    private long planesClasesContratados;

    private long clasesReservadas;

    private long reservasPadel;

    private long clientesActivos;

    private List<MetodoPagoResumen> metodosPago;

    private List<ActividadResumen> actividadServicios;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MetodoPagoResumen {

        private String metodo;

        private long operaciones;

        private double total;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActividadResumen {

        private String servicio;

        private long cantidad;
    }
}