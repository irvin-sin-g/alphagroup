package mx.alphagroup.inventario.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** RF-02: nombre, categoría (id), número de artículos y costo por unidad (más precio de venta y stock mínimo). */
public record ProductoCreateRequest(
        @NotBlank @Size(max = 120) String nombre,
        Long categoriaId,
        @NotNull @Min(0) Integer cantidad,
        @NotNull @DecimalMin("0.00") BigDecimal costoUnitario,
        @NotNull @DecimalMin("0.00") BigDecimal precioVenta,
        @NotNull @Min(0) Integer stockMinimo) {
}
