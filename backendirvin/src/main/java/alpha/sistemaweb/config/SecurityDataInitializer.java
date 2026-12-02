package alpha.sistemaweb.config;

import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class SecurityDataInitializer
        implements CommandLineRunner {

    private static final String
            CORREO_ADMIN =
                "admin@alphagroup";

    private static final String CORREO_ADMIN_ANTERIOR = "admin@alphagroup.local";

    private static final String
            CORREO_RECEPCION =
                "recepcion@alphagroup";

    private static final String CORREO_RECEPCION_ANTERIOR = "recepcion@alphagroup.local";

    private final UsuarioRepository
            usuarioRepository;

    private final PasswordEncoder
            passwordEncoder;

    private final Environment
            environment;

    @Override
    public void run(
            String... args) {

        crearAdminSiNoExiste();

        crearRecepcionSiNoExiste();
    }

    private void crearAdminSiNoExiste() {

        if (usuarioRepository
                .existsByCorreoIgnoreCase(
                        CORREO_ADMIN)) {

            return;
        }

        if (migrarCorreoAnterior(CORREO_ADMIN_ANTERIOR, CORREO_ADMIN, Rol.ADMIN)) {
            return;
        }

        String password =
                obtenerPassword(
                        "ALPHA_ADMIN_PASSWORD");

        Usuario usuario =
                Usuario.builder()
                        .nombre(
                                "Administrador")
                        .correo(
                                CORREO_ADMIN)
                        .password(
                                passwordEncoder
                                    .encode(
                                        password))
                        .rol(
                                Rol.ADMIN)
                        .activo(true)
                        .build();

        usuarioRepository.save(
                usuario);

        System.out.println();
        System.out.println(
                "========================================");
        System.out.println(
                "CUENTA ADMINISTRADOR CREADA");
        System.out.println(
                "Correo: "
                + CORREO_ADMIN);
        System.out.println(
                "========================================");
        System.out.println();
    }

    private void crearRecepcionSiNoExiste() {

        if (usuarioRepository
                .existsByCorreoIgnoreCase(
                        CORREO_RECEPCION)) {

            return;
        }

        if (migrarCorreoAnterior(CORREO_RECEPCION_ANTERIOR, CORREO_RECEPCION, Rol.RECEPCIONISTA)) {
            return;
        }

        String password =
                obtenerPassword(
                        "ALPHA_RECEPCION_PASSWORD");

        Usuario usuario =
                Usuario.builder()
                        .nombre(
                                "Recepción")
                        .correo(
                                CORREO_RECEPCION)
                        .password(
                                passwordEncoder
                                    .encode(
                                        password))
                        .rol(
                                Rol.RECEPCIONISTA)
                        .activo(true)
                        .build();

        usuarioRepository.save(
                usuario);

        System.out.println();
        System.out.println(
                "========================================");
        System.out.println(
                "CUENTA RECEPCIONISTA CREADA");
        System.out.println(
                "Correo: "
                + CORREO_RECEPCION);
        System.out.println(
                "========================================");
        System.out.println();
    }

    private boolean migrarCorreoAnterior(String anterior, String nuevo, Rol rol) {
        var cuentaAnterior = usuarioRepository.findByCorreoIgnoreCase(anterior);
        if (cuentaAnterior.isEmpty()) {
            return false;
        }

        Usuario usuario = cuentaAnterior.get();
        if (usuario.getRol() != rol) {
            throw new IllegalStateException("La cuenta anterior no tiene el rol esperado: " + rol);
        }
        usuario.setCorreo(nuevo);
        usuarioRepository.save(usuario);
        return true;
    }

    private String obtenerPassword(
            String variable) {

        String configurada =
                environment
                        .getProperty(
                                variable);

        if (configurada != null
                && !configurada.isBlank()) {

            return configurada;
        }

        return UUID
                .randomUUID()
                .toString()
                .replace(
                        "-",
                        "")
                .substring(
                        0,
                        14);
    }
}
