package mx.alphagroup.inventario.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import mx.alphagroup.inventario.entity.TipoMovimiento;

/** Solo se aceptan los tipos ENTRADA y MERMA (salida manual: retiro, daño, caducidad u otro). */
public record MovimientoRequest(
        @NotNull Long productoId,
        @NotNull TipoMovimiento tipo,
        @NotNull @Min(1) Integer cantidad,
        @Size(max = 200) String motivo) {
}
