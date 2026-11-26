package alpha.sistemaweb.dto;

import alpha.sistemaweb.model.TipoServicioReserva;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PlanReservaResponse {

    private Long id;
    private TipoServicioReserva tipoServicio;

    private String nombre;

    private int duracionDias;

    private Integer cantidadClases;

    private Integer maxClasesSemana;

    private boolean incluyeGym;

    private double precio;

    private String descripcion;

    private boolean activo;
}