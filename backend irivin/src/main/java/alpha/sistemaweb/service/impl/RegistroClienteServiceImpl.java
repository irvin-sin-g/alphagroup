package alpha.sistemaweb.service.impl;

import java.text.Normalizer;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.RegistroClienteRequest;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.UsuarioRepository;
import alpha.sistemaweb.service.RegistroClienteService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RegistroClienteServiceImpl
        implements RegistroClienteService {

    private final ClienteRepository
            clienteRepository;

    private final UsuarioRepository
            usuarioRepository;

    private final PasswordEncoder
            passwordEncoder;

    @Override
    @Transactional
    public void registrar(
            RegistroClienteRequest request) {

        validarPasswords(
                request);

        String correo =
                normalizarCorreo(
                        request.getCorreo());

        String telefono =
                request
                        .getTelefono()
                        .trim();

        if (usuarioRepository
                .existsByCorreoIgnoreCase(
                        correo)) {

            throw new RuntimeException(
                    "Ya existe una cuenta registrada con este correo");
        }

        List<Cliente> porCorreo =
                clienteRepository
                        .findByActivoTrueAndCorreoIgnoreCase(
                                correo);

        List<Cliente> porTelefono =
                clienteRepository
                        .findByActivoTrueAndTelefono(
                                telefono);

        validarDuplicados(
                porCorreo,
                porTelefono);

        Cliente clienteCorreo =
                porCorreo.isEmpty()
                        ? null
                        : porCorreo.get(0);

        Cliente clienteTelefono =
                porTelefono.isEmpty()
                        ? null
                        : porTelefono.get(0);

        if (clienteCorreo != null
                && clienteTelefono != null
                && !clienteCorreo
                    .getId()
                    .equals(
                        clienteTelefono.getId())) {

            throw new RuntimeException(
                    "Los datos coinciden con registros diferentes. Acude a recepción para verificar tu información");
        }

        Cliente cliente;

        if (clienteCorreo != null) {

            validarIdentidadCompleta(
                    clienteCorreo,
                    request);

            cliente =
                    clienteCorreo;

        } else if (clienteTelefono != null) {

            validarIdentidadPorTelefono(
                    clienteTelefono,
                    request);

            if (clienteTelefono.getCorreo() != null
                    && !clienteTelefono
                        .getCorreo()
                        .isBlank()
                    && !clienteTelefono
                        .getCorreo()
                        .equalsIgnoreCase(
                            correo)) {

                throw new RuntimeException(
                        "El teléfono ya está registrado con otro correo. Acude a recepción");
            }

            clienteTelefono.setCorreo(
                    correo);

            cliente =
                    clienteRepository.save(
                            clienteTelefono);

        } else {

            cliente =
                    Cliente.builder()
                            .nombre(
                                    request
                                        .getNombre()
                                        .trim())
                            .apellidos(
                                    request
                                        .getApellidos()
                                        .trim())
                            .telefono(
                                    telefono)
                            .correo(
                                    correo)
                            .activo(true)
                            .build();

            cliente =
                    clienteRepository.save(
                            cliente);
        }

        if (usuarioRepository
                .existsByClienteId(
                        cliente.getId())) {

            throw new RuntimeException(
                    "Este cliente ya tiene una cuenta de acceso");
        }

        Usuario usuario =
                Usuario.builder()
                        .nombre(
                                cliente.getNombre()
                                + " "
                                + cliente.getApellidos())
                        .correo(
                                correo)
                        .password(
                                passwordEncoder
                                    .encode(
                                        request.getPassword()))
                        .rol(
                                Rol.CLIENTE)
                        .cliente(
                                cliente)
                        .activo(true)
                        .build();

        usuarioRepository.save(
                usuario);
    }

    private void validarPasswords(
            RegistroClienteRequest request) {

        if (!request
                .getPassword()
                .equals(
                    request.getConfirmarPassword())) {

            throw new RuntimeException(
                    "Las contraseñas no coinciden");
        }
    }

    private void validarDuplicados(
            List<Cliente> porCorreo,
            List<Cliente> porTelefono) {

        if (porCorreo.size() > 1) {

            throw new RuntimeException(
                    "Existen varios clientes con este correo. Acude a recepción para verificar tus datos");
        }

        if (porTelefono.size() > 1) {

            throw new RuntimeException(
                    "Existen varios clientes con este teléfono. Acude a recepción para verificar tus datos");
        }
    }

    private void validarIdentidadCompleta(
            Cliente cliente,
            RegistroClienteRequest request) {

        if (!mismoTexto(
                cliente.getNombre(),
                request.getNombre())
                ||
                !mismoTexto(
                    cliente.getApellidos(),
                    request.getApellidos())) {

            throw new RuntimeException(
                    "Los datos proporcionados no coinciden con el cliente registrado. Acude a recepción");
        }

        if (cliente.getTelefono() == null
                || cliente
                    .getTelefono()
                    .isBlank()) {

            throw new RuntimeException(
                    "Tu registro existente no cuenta con un teléfono para verificar tu identidad. Acude a recepción");
        }

        if (!cliente
                .getTelefono()
                .equals(
                    request
                        .getTelefono()
                        .trim())) {

            throw new RuntimeException(
                    "El teléfono no coincide con el cliente registrado. Acude a recepción");
        }
    }

    private void validarIdentidadPorTelefono(
            Cliente cliente,
            RegistroClienteRequest request) {

        if (!mismoTexto(
                cliente.getNombre(),
                request.getNombre())
                ||
                !mismoTexto(
                    cliente.getApellidos(),
                    request.getApellidos())) {

            throw new RuntimeException(
                    "El teléfono ya pertenece a otro registro. Acude a recepción");
        }
    }

    private boolean mismoTexto(
            String valor1,
            String valor2) {

        return normalizarTexto(
                valor1)
                .equals(
                    normalizarTexto(
                        valor2));
    }

    private String normalizarTexto(
            String valor) {

        if (valor == null) {

            return "";
        }

        String limpio =
                Normalizer.normalize(
                        valor.trim(),
                        Normalizer.Form.NFD);

        return limpio
                .replaceAll(
                        "\\p{M}",
                        "")
                .replaceAll(
                        "\\s+",
                        " ")
                .toLowerCase();
    }

    private String normalizarCorreo(
            String correo) {

        return correo
                .trim()
                .toLowerCase();
    }
}