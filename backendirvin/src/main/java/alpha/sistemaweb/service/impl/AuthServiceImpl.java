package alpha.sistemaweb.service.impl;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.LoginRequest;
import alpha.sistemaweb.dto.UsuarioSesionResponse;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.UsuarioRepository;
import alpha.sistemaweb.service.AuthService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl
        implements AuthService {

    private final AuthenticationManager
            authenticationManager;

    private final UsuarioRepository
            usuarioRepository;

    @Override
    public Authentication autenticar(
            LoginRequest request) {

        return authenticationManager
                .authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getCorreo()
                                        .trim()
                                        .toLowerCase(),
                                request.getPassword()
                        )
                );
    }

    @Override
    @Transactional(readOnly = true)
    public UsuarioSesionResponse obtenerSesion(
            String correo) {

        Usuario usuario =
                usuarioRepository
                        .findByCorreoIgnoreCase(
                                correo)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Usuario no encontrado"));

        Long clienteId =
                usuario.getCliente() != null
                        ? usuario
                            .getCliente()
                            .getId()
                        : null;

        return UsuarioSesionResponse
                .builder()
                .id(
                        usuario.getId())
                .nombre(
                        usuario.getNombre())
                .correo(
                        usuario.getCorreo())
                .rol(
                        usuario.getRol())
                .clienteId(
                        clienteId)
                .telefono(usuario.getCliente() == null ? null : usuario.getCliente().getTelefono())
                .build();
    }
}