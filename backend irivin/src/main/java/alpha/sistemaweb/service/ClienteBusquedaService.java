package alpha.sistemaweb.service;

import java.util.List;

import alpha.sistemaweb.dto.ClienteBusquedaResponse;

public interface ClienteBusquedaService {

    List<ClienteBusquedaResponse> buscar(
            String texto);
}