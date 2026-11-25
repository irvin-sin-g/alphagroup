package alpha.sistemaweb.service.impl;

import java.io.IOException;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.ClienteRequest;
import alpha.sistemaweb.dto.ClienteResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.service.ClienteService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClienteServiceImpl implements ClienteService {

    private static final long TAMANO_MAXIMO_FOTO =
            5 * 1024 * 1024;

    private static final Set<String> TIPOS_PERMITIDOS =
            Set.of(
                    "image/jpeg",
                    "image/png"
            );

    private final ClienteRepository clienteRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ClienteResponse> obtenerTodos() {

        return clienteRepository
                .findByActivoTrue()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ClienteResponse obtenerPorId(Long id) {

        Cliente cliente = buscarCliente(id);

        return convertirAResponse(cliente);
    }

    @Override
    @Transactional
    public ClienteResponse crear(
            ClienteRequest request) {

        Cliente cliente = Cliente.builder()
                .nombre(
                        request.getNombre().trim())
                .apellidos(
                        request.getApellidos().trim())
                .telefono(
                        normalizarOpcional(
                                request.getTelefono()))
                .correo(
                        normalizarOpcional(
                                request.getCorreo()))
                .activo(true)
                .build();

        return convertirAResponse(
                clienteRepository.save(cliente));
    }

    @Override
    @Transactional
    public ClienteResponse actualizar(
            Long id,
            ClienteRequest request) {

        Cliente cliente =
                buscarCliente(id);

        cliente.setNombre(
                request.getNombre().trim());

        cliente.setApellidos(
                request.getApellidos().trim());

        cliente.setTelefono(
                normalizarOpcional(
                        request.getTelefono()));

        cliente.setCorreo(
                normalizarOpcional(
                        request.getCorreo()));

        return convertirAResponse(
                clienteRepository.save(cliente));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {

        Cliente cliente =
                buscarCliente(id);

        cliente.setActivo(false);

        clienteRepository.save(cliente);
    }

    @Override
    @Transactional
    public void guardarFoto(
            Long id,
            MultipartFile foto)
            throws IOException {

        Cliente cliente =
                buscarCliente(id);

        if (foto == null || foto.isEmpty()) {

            throw new RuntimeException(
                    "Selecciona una fotografía");
        }

        if (foto.getSize()
                > TAMANO_MAXIMO_FOTO) {

            throw new RuntimeException(
                    "La fotografía no puede superar los 5 MB");
        }

        String tipo =
                foto.getContentType();

        if (tipo == null
                || !TIPOS_PERMITIDOS.contains(tipo)) {

            throw new RuntimeException(
                    "La fotografía debe ser JPG, JPEG o PNG");
        }

        cliente.setFoto(
                foto.getBytes());

        cliente.setFotoTipoContenido(
                tipo);

        clienteRepository.save(cliente);
    }

    @Override
    @Transactional
    public void eliminarFoto(Long id) {

        Cliente cliente =
                buscarCliente(id);

        cliente.setFoto(null);
        cliente.setFotoTipoContenido(null);

        clienteRepository.save(cliente);
    }

    @Override
    @Transactional(readOnly = true)
    public Cliente obtenerClienteConFoto(
            Long id) {

        return buscarCliente(id);
    }

    private Cliente buscarCliente(
            Long id) {

        return clienteRepository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Cliente no encontrado"));
    }

    private ClienteResponse convertirAResponse(
            Cliente cliente) {

        return ClienteResponse.builder()
                .id(cliente.getId())
                .nombre(cliente.getNombre())
                .apellidos(cliente.getApellidos())
                .telefono(cliente.getTelefono())
                .correo(cliente.getCorreo())
                .tieneFoto(
                        cliente.getFoto() != null
                        && cliente.getFoto().length > 0)
                .activo(cliente.isActivo())
                .build();
    }

    private String normalizarOpcional(
            String valor) {

        if (valor == null
                || valor.trim().isEmpty()) {

            return null;
        }

        return valor.trim();
    }
}