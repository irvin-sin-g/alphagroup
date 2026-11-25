package alpha.sistemaweb.service.impl;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.UsuarioRequest;
import alpha.sistemaweb.dto.UsuarioResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.UsuarioRepository;
import alpha.sistemaweb.service.UsuarioService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioServiceImpl
        implements UsuarioService {

    private final UsuarioRepository
            usuarioRepository;

    private final ClienteRepository
            clienteRepository;

    private final PasswordEncoder
            passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<UsuarioResponse>
            obtenerTodos() {

        return usuarioRepository
                .findAllByOrderByNombreAsc()
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public UsuarioResponse obtenerPorId(
            Long id) {

        return convertir(
                buscarUsuario(id));
    }

    @Override
    @Transactional
    public UsuarioResponse crear(
            UsuarioRequest request) {

        String correo =
                normalizarCorreo(
                        request.getCorreo());

        if (usuarioRepository
                .existsByCorreoIgnoreCase(
                        correo)) {

            throw new RuntimeException(
                    "Ya existe un usuario con ese correo");
        }

        if (request.getPassword() == null
                || request
                    .getPassword()
                    .isBlank()) {

            throw new RuntimeException(
                    "La contraseña es obligatoria");
        }

        Cliente cliente =
                obtenerClienteSegunRol(
                        request.getRol(),
                        request.getClienteId(),
                        null);

        Usuario usuario =
                Usuario.builder()
                        .nombre(
                                request
                                    .getNombre()
                                    .trim())
                        .correo(
                                correo)
                        .password(
                                passwordEncoder
                                    .encode(
                                        request
                                            .getPassword()))
                        .rol(
                                request.getRol())
                        .cliente(
                                cliente)
                        .activo(
                                request.getActivo()
                                == null
                                    || request.getActivo())
                        .build();

        return convertir(
                usuarioRepository.save(
                        usuario));
    }

    @Override
    @Transactional
    public UsuarioResponse actualizar(
            Long id,
            UsuarioRequest request,
            String correoUsuarioActual) {

        Usuario usuario =
                buscarUsuario(id);

        String correo =
                normalizarCorreo(
                        request.getCorreo());

        usuarioRepository
                .findByCorreoIgnoreCase(
                        correo)
                .filter(encontrado ->
                        !encontrado
                            .getId()
                            .equals(id))
                .ifPresent(encontrado -> {

                    throw new RuntimeException(
                            "Ya existe un usuario con ese correo");
                });

        boolean esUsuarioActual =
                usuario.getCorreo()
                        .equalsIgnoreCase(
                                correoUsuarioActual);

        boolean nuevoActivo =
                request.getActivo() == null
                        ? usuario.isActivo()
                        : request.getActivo();

        if (esUsuarioActual) {

            if (!nuevoActivo) {

                throw new RuntimeException(
                        "No puedes desactivar tu propia cuenta");
            }

            if (request.getRol()
                    != usuario.getRol()) {

                throw new RuntimeException(
                        "No puedes cambiar el rol de tu propia cuenta");
            }
        }

        validarUltimoAdministrador(
                usuario,
                request.getRol(),
                nuevoActivo);

        Cliente cliente =
                obtenerClienteSegunRol(
                        request.getRol(),
                        request.getClienteId(),
                        usuario.getId());

        usuario.setNombre(
                request
                    .getNombre()
                    .trim());

        usuario.setCorreo(
                correo);

        usuario.setRol(
                request.getRol());

        usuario.setCliente(
                cliente);

        usuario.setActivo(
                nuevoActivo);

        if (request.getPassword() != null
                && !request
                    .getPassword()
                    .isBlank()) {

            usuario.setPassword(
                    passwordEncoder
                            .encode(
                                request
                                    .getPassword()));
        }

        return convertir(
                usuarioRepository.save(
                        usuario));
    }

    private Usuario buscarUsuario(
            Long id) {

        return usuarioRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Usuario no encontrado"));
    }

    private Cliente obtenerClienteSegunRol(
            Rol rol,
            Long clienteId,
            Long usuarioActualId) {

        if (rol != Rol.CLIENTE) {

            return null;
        }

        if (clienteId == null) {

            throw new RuntimeException(
                    "Debe seleccionar el cliente relacionado");
        }

        Cliente cliente =
                clienteRepository
                        .findByIdAndActivoTrue(
                                clienteId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cliente no encontrado"));

        usuarioRepository
                .findByClienteId(
                        clienteId)
                .filter(usuario ->
                        usuarioActualId == null
                        || !usuario
                            .getId()
                            .equals(
                                usuarioActualId))
                .ifPresent(usuario -> {

                    throw new RuntimeException(
                            "Este cliente ya tiene una cuenta de acceso");
                });

        return cliente;
    }

    private void validarUltimoAdministrador(
            Usuario usuario,
            Rol nuevoRol,
            boolean nuevoActivo) {

        if (usuario.getRol()
                != Rol.ADMIN) {

            return;
        }

        boolean dejaraDeSerAdminActivo =
                nuevoRol != Rol.ADMIN
                || !nuevoActivo;

        if (!dejaraDeSerAdminActivo) {

            return;
        }

        long administradoresActivos =
                usuarioRepository
                        .countByRolAndActivoTrue(
                                Rol.ADMIN);

        if (administradoresActivos <= 1) {

            throw new RuntimeException(
                    "El sistema debe conservar al menos un administrador activo");
        }
    }

    private String normalizarCorreo(
            String correo) {

        return correo
                .trim()
                .toLowerCase();
    }

    private UsuarioResponse convertir(
            Usuario usuario) {

        Long clienteId =
                null;

        String clienteNombre =
                null;

        if (usuario.getCliente() != null) {

            clienteId =
                    usuario
                        .getCliente()
                        .getId();

            clienteNombre =
                    usuario
                        .getCliente()
                        .getNombre()
                    + " "
                    + usuario
                        .getCliente()
                        .getApellidos();
        }

        return UsuarioResponse
                .builder()
                .id(
                        usuario.getId())
                .nombre(
                        usuario.getNombre())
                .correo(
                        usuario.getCorreo())
                .rol(
                        usuario.getRol())
                .activo(
                        usuario.isActivo())
                .clienteId(
                        clienteId)
                .clienteNombre(
                        clienteNombre)
                .build();
    }
}