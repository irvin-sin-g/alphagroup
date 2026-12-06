package alpha.sistemaweb.service.impl;

import java.io.IOException;
import java.util.List;
import java.util.Locale;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.ClienteRequest;
import alpha.sistemaweb.dto.ClienteResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.UsuarioRepository;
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
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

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

        validarCredenciales(request);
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

        Cliente guardado = clienteRepository.save(cliente);
        guardarCuenta(guardado, request, Usuario.builder().rol(Rol.CLIENTE).cliente(guardado).build());
        return convertirAResponse(guardado);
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

        var cuenta = usuarioRepository.findByClienteId(id);
        if (cuenta.isPresent() || request.getPassword() != null) {
            String correo = normalizarOpcional(request.getCorreo());
            boolean cambiaIdentidad = cuenta.map(usuario -> !usuario.getCorreo().equalsIgnoreCase(correo))
                    .orElse(false);
            if (cambiaIdentidad || request.getPassword() != null) {
                var sesion = SecurityContextHolder.getContext().getAuthentication();
                if (sesion == null || sesion.getAuthorities().stream()
                        .noneMatch(rol -> "ROLE_ADMIN".equals(rol.getAuthority()))) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                            "Solo administración puede cambiar las credenciales de un cliente existente");
                }
            }
            var usuario = cuenta.orElseGet(() -> Usuario.builder().rol(Rol.CLIENTE).cliente(cliente).build());
            guardarCuenta(cliente, request, usuario);
        } else {
            cliente.setCorreo(normalizarOpcional(request.getCorreo()));
        }

        return convertirAResponse(cliente);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {

        Cliente cliente =
                buscarCliente(id);

        cliente.setActivo(false);
        usuarioRepository.findByClienteId(id).ifPresent(usuario -> usuario.setActivo(false));

        clienteRepository.save(cliente);
    }

    private void validarCredenciales(ClienteRequest request) {
        if (normalizarOpcional(request.getCorreo()) == null || request.getPassword() == null
                || request.getPassword().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El correo y la contraseña son obligatorios para crear la cuenta");
        }
    }

    private void guardarCuenta(Cliente cliente, ClienteRequest request, Usuario usuario) {
        String correo = normalizarOpcional(request.getCorreo());
        if (correo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El cliente con cuenta necesita un correo");
        }
        correo = correo.toLowerCase(Locale.ROOT);
        if (clienteRepository.findByActivoTrueAndCorreoIgnoreCase(correo).stream()
                .anyMatch(otro -> !otro.getId().equals(cliente.getId()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo pertenece a otro cliente activo");
        }
        var existente = usuarioRepository.findByCorreoIgnoreCase(correo);
        if (existente.isPresent() && !existente.get().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está asociado a otra cuenta");
        }
        if (usuario.getId() == null) {
            validarCredenciales(request);
        }
        String password = request.getPassword();
        if (password != null) {
            if (password.isBlank() || password.getBytes(StandardCharsets.UTF_8).length > 72) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Contraseña inválida");
            }
            usuario.setPassword(passwordEncoder.encode(password));
        }
        cliente.setCorreo(correo);
        usuario.setCorreo(correo);
        String nombre = cliente.getNombre() + " " + cliente.getApellidos();
        usuario.setNombre(nombre.substring(0, Math.min(nombre.length(), 120)));
        usuarioRepository.save(usuario);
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
