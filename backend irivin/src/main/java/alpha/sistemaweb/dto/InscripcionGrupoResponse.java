package alpha.sistemaweb.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class InscripcionGrupoResponse {

    private Long id;

    private Long clienteId;

    private String nombreCliente;

    private Long grupoId;

    private String nombreGrupo;

    private int sesionesReservadas;
}