package alpha.sistemaweb.dto;

import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ElegibilidadGrupoResponse {

    private boolean elegible;

    private String mensaje;

    private Long clientePlanId;

    private Long planId;

    private String nombrePlan;

    private LocalDate fechaInicio;

    private LocalDate fechaFin;

    private Integer clasesDisponibles;
}