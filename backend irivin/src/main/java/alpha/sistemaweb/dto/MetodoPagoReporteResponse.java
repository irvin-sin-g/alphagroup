package alpha.sistemaweb.dto;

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
public class MetodoPagoReporteResponse {

    private MetodoPago metodoPago;
    private int numeroVentas;
    private double total;
}