package alpha.sistemaweb.dto;


import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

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
public class ClienteMembresiaResponse {

    private Long id;
    private Long clienteId;
    private String nombreCliente;
    private Long membresiaId;
    private String nombreMembresia;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;

    private LocalTime horaVigencia;
    private LocalDateTime fechaRegistro;
    private double precioPagado;
    private String estado;
}