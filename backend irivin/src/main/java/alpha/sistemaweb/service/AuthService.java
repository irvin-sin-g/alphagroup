package alpha.sistemaweb.service;

import org.springframework.security.core.Authentication;

import alpha.sistemaweb.dto.LoginRequest;
import alpha.sistemaweb.dto.UsuarioSesionResponse;

public interface AuthService {

    Authentication autenticar(
            LoginRequest request);

    UsuarioSesionResponse obtenerSesion(
            String correo);
}