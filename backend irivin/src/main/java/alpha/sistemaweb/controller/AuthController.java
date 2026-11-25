package alpha.sistemaweb.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.LoginRequest;
import alpha.sistemaweb.dto.RegistroClienteRequest;
import alpha.sistemaweb.dto.UsuarioSesionResponse;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.UsuarioRepository;
import alpha.sistemaweb.service.AuthService;
import alpha.sistemaweb.service.RegistroClienteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService
            authService;

    private final RegistroClienteService
            registroClienteService;

    private final SecurityContextRepository
            securityContextRepository;

    private final UsuarioRepository usuarioRepository;

    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>>
            csrf(
                    CsrfToken csrfToken) {

        return ResponseEntity.ok(
                Map.of(
                        "token",
                        csrfToken.getToken()
                )
        );
    }

    @PostMapping("/registro")
    public ResponseEntity<UsuarioSesionResponse>
            registro(
                    @Valid
                    @RequestBody
                    RegistroClienteRequest request,
                    HttpServletRequest httpRequest,
                    HttpServletResponse httpResponse) {

        registroClienteService
                .registrar(
                        request);

        LoginRequest login =
                new LoginRequest();

        login.setCorreo(
                request.getCorreo());

        login.setPassword(
                request.getPassword());

        Authentication authentication =
                authService
                        .autenticar(
                                login);

        guardarSesion(
                authentication,
                httpRequest,
                httpResponse);

        return ResponseEntity
                .status(
                        HttpStatus.CREATED)
                .body(
                        authService
                            .obtenerSesion(
                                authentication
                                    .getName()));
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioSesionResponse>
            login(
                    @Valid
                    @RequestBody
                    LoginRequest request,
                    HttpServletRequest httpRequest,
                    HttpServletResponse httpResponse) {

        Authentication authentication =
                authService
                        .autenticar(
                                request);

        guardarSesion(
                authentication,
                httpRequest,
                httpResponse);

        return ResponseEntity.ok(
                authService
                        .obtenerSesion(
                                authentication
                                    .getName()));
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioSesionResponse>
            me(
                    Authentication authentication) {

        return ResponseEntity.ok(
                authService
                        .obtenerSesion(
                                authentication
                                    .getName()));
    }

    /** Identidades centrales disponibles para que recepción asigne una cita. */
    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioSesionResponse>> usuarios() {
        List<UsuarioSesionResponse> clientes = usuarioRepository
                .findAllByOrderByNombreAsc()
                .stream()
                .filter(Usuario::isActivo)
                .filter(usuario -> usuario.getRol() == Rol.CLIENTE)
                .map(usuario -> authService.obtenerSesion(usuario.getCorreo()))
                .toList();
        return ResponseEntity.ok(clientes);
    }

    private void guardarSesion(
            Authentication authentication,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        SecurityContext context =
                SecurityContextHolder
                        .createEmptyContext();

        context.setAuthentication(
                authentication);

        SecurityContextHolder
                .setContext(
                        context);

        securityContextRepository
                .saveContext(
                        context,
                        httpRequest,
                        httpResponse);
    }
}
