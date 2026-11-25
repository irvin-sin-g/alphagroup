package mx.alphagroup.inventario.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** RF-03. La existencia NO se edita aquí: cambia solo mediante movimientos (entradas y salidas). */
public record ProductoUpdateRequest(
        @NotBlank @Size(max = 120) String nombre,
        Long categoriaId,
        @NotNull @DecimalMin("0.00") BigDecimal costoUnitario,
        @NotNull @DecimalMin("0.00") BigDecimal precioVenta,
        @NotNull @Min(0) Integer stockMinimo) {
}
