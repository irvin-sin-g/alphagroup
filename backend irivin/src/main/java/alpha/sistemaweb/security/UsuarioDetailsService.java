package alpha.sistemaweb.security;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioDetailsService
        implements UserDetailsService {

    private final UsuarioRepository
            usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(
            String correo)
            throws UsernameNotFoundException {

        Usuario usuario =
                usuarioRepository
                        .findByCorreoIgnoreCase(
                                correo)
                        .orElseThrow(() ->
                                new UsernameNotFoundException(
                                        "Usuario no encontrado"));

        return User
                .withUsername(
                        usuario.getCorreo())
                .password(
                        usuario.getPassword())
                .roles(
                        usuario.getRol().name())
                .disabled(
                        !usuario.isActivo())
                .build();
    }
}