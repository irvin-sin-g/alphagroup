package alpha.sistemaweb.dto;

import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteMembresiasResponse {

    private long contratadas;

    private double ingresos;

    private long vigentes;

    private long porVencer;

    private long vencidas;

    private List<Plan> planes;

    private List<OrigenGym> origenGym;

    private List<Contratacion> detalle;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Plan {

        private String nombre;

        private long contrataciones;

        private double ingresos;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrigenGym {

        private String origen;

        private long clientes;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Contratacion {

        private Long id;

        private String cliente;

        private String membresia;

        private LocalDate fechaInicio;

        private LocalDate fechaFin;

        private double precioPagado;

        private String estado;
    }
}