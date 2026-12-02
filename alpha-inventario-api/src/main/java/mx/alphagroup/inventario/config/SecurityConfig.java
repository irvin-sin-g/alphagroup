package mx.alphagroup.inventario.config;

import java.util.Arrays;
import java.util.List;
import mx.alphagroup.inventario.security.CentralSessionClient;
import mx.alphagroup.inventario.security.CentralSessionFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    private static final String GERENTE = "GERENTE";
    private static final String RECEPCIONISTA = "RECEPCIONISTA";
    private static final String USUARIO = "USUARIO";

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, CentralSessionClient sessions,
                                    @Value("${SESSION_COOKIE_DOMAIN:}") String cookieDomain,
                                    @Value("${SESSION_COOKIE_SECURE:false}") boolean secure) throws Exception {
        CookieCsrfTokenRepository csrf = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrf.setCookieName("ALBERTO-XSRF-TOKEN");
        csrf.setCookiePath("/");
        csrf.setCookieCustomizer(cookie -> {
            cookie.secure(secure).sameSite("Lax");
            if (!cookieDomain.isBlank()) {
                cookie.domain(cookieDomain);
            }
        });
        CsrfTokenRequestAttributeHandler csrfHandler = new CsrfTokenRequestAttributeHandler();

        http
            .csrf(csrfConfig -> csrfConfig
                    .csrfTokenRepository(csrf)
                    .csrfTokenRequestHandler((request, response, deferredToken) -> {
                        csrfHandler.handle(request, response, deferredToken);
                        if (HttpMethod.GET.matches(request.getMethod()) && request.getServletPath().startsWith("/api/")) {
                            deferredToken.get().getToken();
                        }
                    }))
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .httpBasic(b -> b.disable())
            .formLogin(f -> f.disable())
            .logout(l -> l.disable())
            .exceptionHandling(e -> e
                    .authenticationEntryPoint((req, res, ex) -> {
                        res.setStatus(401);
                        res.setContentType("application/json;charset=UTF-8");
                        res.getWriter().write("{\"status\":401,\"error\":\"Unauthorized\",\"mensaje\":\"Inicia sesión en el sistema principal.\"}");
                    })
                    .accessDeniedHandler((req, res, ex) -> {
                        res.setStatus(403);
                        res.setContentType("application/json;charset=UTF-8");
                        res.getWriter().write("{\"status\":403,\"error\":\"Forbidden\",\"mensaje\":\"Tu rol no tiene permiso para esta operación.\"}");
                    }))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/productos", "/api/productos/**").hasAnyRole(GERENTE, RECEPCIONISTA)
                .requestMatchers("/api/productos", "/api/productos/**").hasRole(GERENTE)
                .requestMatchers("/api/movimientos/**", "/api/reportes/**").hasRole(GERENTE)
                .requestMatchers(HttpMethod.GET, "/api/categorias", "/api/categorias/**").hasAnyRole(GERENTE, RECEPCIONISTA)
                .requestMatchers("/api/categorias", "/api/categorias/**").hasRole(GERENTE)
                .requestMatchers("/api/inventario/alertas").hasAnyRole(GERENTE, RECEPCIONISTA)
                .requestMatchers("/api/guarderia/**").hasAnyRole(GERENTE, RECEPCIONISTA)
                .requestMatchers(HttpMethod.GET, "/api/citas/mias").hasAnyRole(GERENTE, RECEPCIONISTA, USUARIO)
                .requestMatchers(HttpMethod.GET, "/api/citas/usuarios").hasAnyRole(GERENTE, RECEPCIONISTA)
                .requestMatchers(HttpMethod.GET, "/api/citas").hasAnyRole(GERENTE, RECEPCIONISTA)
                .requestMatchers("/api/citas/**").hasAnyRole(GERENTE, RECEPCIONISTA, USUARIO)
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll())
            .addFilterBefore(new CentralSessionFilter(sessions), AnonymousAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${alpha.cors.allowed-origins:http://localhost:5174}") String origins) {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-XSRF-TOKEN"));
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cfg);
        return source;
    }
}
