package mx.alphagroup.inventario.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.filter.OncePerRequestFilter;

public class CentralSessionFilter extends OncePerRequestFilter {
    private final CentralSessionClient sessions;

    public CentralSessionFilter(CentralSessionClient sessions) { this.sessions = sessions; }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        return "OPTIONS".equalsIgnoreCase(request.getMethod())
                || path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String cookie = request.getHeader("Cookie");
        if (cookie != null && !cookie.isBlank()) {
            try {
                CentralSessionUser user = sessions.currentUser(cookie);
                if (user != null && user.correo() != null && user.rol() != null) {
                    CentralUserPrincipal principal = new CentralUserPrincipal(user);
                    var authentication = new UsernamePasswordAuthenticationToken(
                            principal, null, principal.getAuthorities());
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            } catch (HttpClientErrorException e) {
                if (e.getStatusCode().is5xxServerError()) {
                    response.sendError(HttpStatus.SERVICE_UNAVAILABLE.value(), "Servicio de sesión no disponible");
                    return;
                }
            } catch (RestClientException e) {
                response.sendError(HttpStatus.SERVICE_UNAVAILABLE.value(), "No se pudo validar la sesión central");
                return;
            }
        }
        try {
            chain.doFilter(request, response);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
