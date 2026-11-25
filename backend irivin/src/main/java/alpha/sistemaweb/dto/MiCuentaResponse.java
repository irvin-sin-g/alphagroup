package alpha.sistemaweb.dto;

import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MiCuentaResponse {

    private ClienteResponse cliente;

    private ClienteMembresiaResponse membresia;

    private List<ClientePlanReservaResponse> planes;
}