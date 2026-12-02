package alpha.sistemaweb.security;

import java.io.IOException;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final UsuarioDetailsService
            usuarioDetailsService;

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider
            authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider();

        provider.setUserDetailsService(
                usuarioDetailsService);

        provider.setPasswordEncoder(
                passwordEncoder());

        return provider;
    }

    @Bean
    public AuthenticationManager
            authenticationManager(
                    AuthenticationConfiguration configuration)
                    throws Exception {

        return configuration
                .getAuthenticationManager();
    }

    @Bean
    public SecurityContextRepository
            securityContextRepository() {

        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SecurityFilterChain
            securityFilterChain(
                    HttpSecurity http,
                    SecurityContextRepository
                            securityContextRepository,
                    @Value("${server.servlet.session.cookie.domain:}") String cookieDomain,
                    @Value("${server.servlet.session.cookie.secure:false}") boolean secure)
                    throws Exception {

        CookieCsrfTokenRepository csrfRepository =
                CookieCsrfTokenRepository
                        .withHttpOnlyFalse();

        csrfRepository.setCookiePath(
                "/");
        csrfRepository.setCookieCustomizer(cookie -> {
            cookie.secure(secure).sameSite("Lax");
            if (!cookieDomain.isBlank()) {
                cookie.domain(cookieDomain);
            }
        });

        CsrfTokenRequestAttributeHandler
                csrfHandler =
                    new CsrfTokenRequestAttributeHandler();

        csrfHandler
                .setCsrfRequestAttributeName(
                        "_csrf");

        http
                .cors(cors -> {
                })

                .csrf(csrf ->
                        csrf
                            .csrfTokenRepository(
                                    csrfRepository)
                            .csrfTokenRequestHandler(
                                    csrfHandler)
                )

                .securityContext(context ->
                        context
                            .securityContextRepository(
                                    securityContextRepository)
                )

                .sessionManagement(session ->
                        session
                            .sessionCreationPolicy(
                                    SessionCreationPolicy.IF_REQUIRED)
                )

                .authenticationProvider(
                        authenticationProvider())

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**")
                        .permitAll()

                        /*
                         * ==========================
                         * AUTENTICACIÓN PÚBLICA
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/auth/login",
                                "/api/auth/registro",
                                "/api/auth/csrf")
                        .permitAll()

                        .requestMatchers(
                                "/api/auth/me",
                                "/api/auth/logout")
                        .authenticated()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/auth/usuarios")
                        .hasAnyRole("ADMIN", "RECEPCIONISTA")

                        /*
                         * ==========================
                         * USUARIOS
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/usuarios/**")
                        .hasRole(
                                "ADMIN")

                        /*
                         * ==========================
                         * PORTAL CLIENTE
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/mi-cuenta/**")
                        .hasRole(
                                "CLIENTE")

                        /*
                         * ==========================
                         * REPORTES
                         * ADMIN + RECEPCIONISTA
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/reportes/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        /*
                         * ==========================
                         * CLIENTES
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/clientes/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        /*
                         * ==========================
                         * MEMBRESÍAS
                         * ==========================
                         */

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/membresias/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA",
                                "CLIENTE")

                        .requestMatchers(
                                "/api/membresias/**")
                        .hasRole(
                                "ADMIN")

                        /*
                         * ==========================
                         * PRODUCTOS
                         * ==========================
                         */

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/productos/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        .requestMatchers(
                                "/api/productos/**")
                        .hasRole(
                                "ADMIN")

                        /*
                         * ==========================
                         * VENTAS
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/ventas/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        /*
                         * ==========================
                         * INSTRUCTORES
                         * ==========================
                         */

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/instructores/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA",
                                "CLIENTE")

                        .requestMatchers(
                                "/api/instructores/**")
                        .hasRole(
                                "ADMIN")

                        /*
                         * ==========================
                         * PLANES INDOOR / BARRE
                         * ==========================
                         */

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservaciones/planes/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA",
                                "CLIENTE")

                        .requestMatchers(
                                "/api/reservaciones/planes/**")
                        .hasRole(
                                "ADMIN")

                        /*
                         * ==========================
                         * RESERVACIÓN DE CLASES
                         * ==========================
                         */

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservaciones/clases/disponibles")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA",
                                "CLIENTE")

                        .requestMatchers(
                                "/api/reservaciones/clases/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        /*
                         * ==========================
                         * PROGRAMACIÓN DE CLASES
                         *
                         * RECEPCIONISTA SÍ PUEDE
                         * CREAR / MODIFICAR
                         * ==========================
                         */

                        .requestMatchers(
                                "/api/programacion-clases/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        /*
                         * ==========================
                         * PÁDEL
                         * ==========================
                         */

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reservaciones/padel/canchas")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA",
                                "CLIENTE")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/reservaciones/padel/configuracion")
                        .hasRole(
                                "ADMIN")

                        .requestMatchers(
                                "/api/reservaciones/padel/**")
                        .hasAnyRole(
                                "ADMIN",
                                "RECEPCIONISTA")

                        .anyRequest()
                        .authenticated()
                )

                .formLogin(form ->
                        form.disable())

                .httpBasic(basic ->
                        basic.disable())

                .logout(logout ->
                        logout
                            .logoutUrl(
                                    "/api/auth/logout")
                            .invalidateHttpSession(
                                    true)
                            .clearAuthentication(
                                    true)
                            .deleteCookies(
                                    "JSESSIONID")
                            .logoutSuccessHandler(
                                    (
                                        request,
                                        response,
                                        authentication
                                    ) -> {

                                        response.setStatus(
                                                HttpServletResponse.SC_OK);

                                        response.setContentType(
                                                MediaType.APPLICATION_JSON_VALUE);

                                        response.getWriter()
                                                .write(
                                                    "{\"mensaje\":\"Sesión cerrada correctamente\"}");
                                    }
                            )
                )

                .exceptionHandling(exception ->
                        exception

                            .authenticationEntryPoint(
                                    (
                                        request,
                                        response,
                                        authException
                                    ) ->
                                        escribirError(
                                                response,
                                                HttpServletResponse.SC_UNAUTHORIZED,
                                                "Debes iniciar sesión")
                            )

                            .accessDeniedHandler(
                                    (
                                        request,
                                        response,
                                        accessDeniedException
                                    ) ->
                                        escribirError(
                                                response,
                                                HttpServletResponse.SC_FORBIDDEN,
                                                "No tienes permisos para realizar esta acción")
                            )
                );

        return http.build();
    }

    private void escribirError(
            HttpServletResponse response,
            int status,
            String mensaje)
            throws IOException {

        response.setStatus(
                status);

        response.setContentType(
                MediaType.APPLICATION_JSON_VALUE);

        response.setCharacterEncoding(
                "UTF-8");

        response.getWriter()
                .write(
                        "{\"mensaje\":\""
                        + mensaje
                        + "\"}");
    }
}
