package alpha.sistemaweb.dto;

import alpha.sistemaweb.model.TipoServicioReserva;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PlanReservaRequest {

    @NotNull(
        message = "El tipo de servicio es obligatorio"
    )
    private TipoServicioReserva tipoServicio;

    @NotBlank(
        message = "El nombre es obligatorio"
    )
    @Size(
        max = 100,
        message = "El nombre no puede superar 100 caracteres"
    )
    private String nombre;

    @Min(
        value = 1,
        message = "La duración debe ser mayor a cero"
    )
    private int duracionDias;

    @Min(
        value = 1,
        message = "La cantidad de clases debe ser mayor a cero"
    )
    private Integer cantidadClases;

    @Min(
        value = 1,
        message = "El máximo semanal debe ser mayor a cero"
    )
    private Integer maxClasesSemana;

    private boolean incluyeGym;

    @Positive(
        message = "El precio debe ser mayor a cero"
    )
    private double precio;

    @Size(
        max = 255,
        message = "La descripción no puede superar 255 caracteres"
    )
    private String descripcion;
}