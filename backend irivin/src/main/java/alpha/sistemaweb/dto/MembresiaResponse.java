package alpha.sistemaweb.dto;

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
public class MembresiaResponse {

    private Long id;
    private String nombre;
    private int duracionDias;
    private double precio;
    private String descripcion;
    private boolean activo;
}