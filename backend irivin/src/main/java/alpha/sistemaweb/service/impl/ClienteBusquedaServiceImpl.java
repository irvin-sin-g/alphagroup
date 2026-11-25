package alpha.sistemaweb.service.impl;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ClienteBusquedaResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.service.ClienteBusquedaService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClienteBusquedaServiceImpl
        implements ClienteBusquedaService {

    private final ClienteRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<ClienteBusquedaResponse> buscar(
            String texto) {

        String termino =
                texto == null
                    ? ""
                    : texto.trim();

        return repository
                .buscarActivos(
                    termino,
                    PageRequest.of(
                        0,
                        20
                    )
                )
                .stream()
                .map(this::convertir)
                .toList();
    }

    private ClienteBusquedaResponse convertir(
            Cliente cliente) {

        return ClienteBusquedaResponse.builder()
                .id(
                    cliente.getId())
                .nombre(
                    cliente.getNombre())
                .apellidos(
                    cliente.getApellidos())
                .telefono(
                    cliente.getTelefono())
                .correo(
                    cliente.getCorreo())
                .tieneFoto(
                    cliente.getFoto() != null
                    && cliente.getFoto().length > 0)
                .build();
    }
}