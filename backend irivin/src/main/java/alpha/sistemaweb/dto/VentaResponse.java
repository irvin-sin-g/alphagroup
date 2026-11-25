package alpha.sistemaweb.dto;

import java.time.LocalDateTime;
import java.util.List;

import alpha.sistemaweb.model.MetodoPago;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VentaResponse {

    private Long id;
    private LocalDateTime fecha;
    private MetodoPago metodoPago;
    private double total;
    private List<DetalleVentaResponse> detalles;
}