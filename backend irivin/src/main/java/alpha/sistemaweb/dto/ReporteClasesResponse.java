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
public class ReporteClasesResponse {

    private long reservaciones;

    private long sesionesProgramadas;

    private long sesionesCanceladas;

    private double ocupacionPromedio;

    private long clientesAtendidos;

    private List<Grupo> grupos;

    private List<Instructor> instructores;

    private List<Sesion> sesiones;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Grupo {

        private Long id;

        private String nombre;

        private String servicio;

        private long sesiones;

        private long reservaciones;

        private long capacidad;

        private double ocupacion;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Instructor {

        private Long id;

        private String nombre;

        private long sesiones;

        private long reservaciones;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Sesion {

        private Long id;

        private String grupo;

        private String servicio;

        private String instructor;

        private LocalDate fecha;

        private LocalTime horaInicio;

        private LocalTime horaFin;

        private int cupo;

        private long reservaciones;

        private String estado;
    }
}