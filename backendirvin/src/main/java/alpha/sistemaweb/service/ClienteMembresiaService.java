package alpha.sistemaweb.service;



import java.util.List;

import alpha.sistemaweb.dto.ClienteMembresiaResponse;
import alpha.sistemaweb.dto.ContratacionMembresiaRequest;



public interface ClienteMembresiaService {

    ClienteMembresiaResponse contratar(
            Long clienteId,
            ContratacionMembresiaRequest request);

    ClienteMembresiaResponse renovar(
            Long clienteId,
            ContratacionMembresiaRequest request);

    ClienteMembresiaResponse previsualizar(Long clienteId, Long membresiaId);

    List<ClienteMembresiaResponse> obtenerHistorial(
            Long clienteId);
    ClienteMembresiaResponse obtenerMembresiaActual(Long clienteId);
    List<ClienteMembresiaResponse> obtenerVigentes();

    List<ClienteMembresiaResponse> obtenerProximasAVencer(int dias);

    List<ClienteMembresiaResponse> obtenerVencidas();
}