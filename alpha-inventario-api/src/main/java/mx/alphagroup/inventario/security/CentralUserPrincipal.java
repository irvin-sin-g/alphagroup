package mx.alphagroup.inventario.security;

import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public final class CentralUserPrincipal implements UserDetails {
    private final CentralSessionUser user;
    private final List<GrantedAuthority> authorities;

    public CentralUserPrincipal(CentralSessionUser user) {
        this.user = user;
        String role = switch (user.rol()) {
            case "ADMIN" -> "GERENTE";
            case "RECEPCIONISTA" -> "RECEPCIONISTA";
            case "CLIENTE" -> "USUARIO";
            default -> "UNAUTHORIZED_ROLE";
        };
        this.authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));
    }

    public Long getId() { return user.id(); }
    public String getNombre() { return user.nombre(); }
    public String getTelefono() { return user.telefono(); }
    public String getCorreo() { return user.correo(); }
    public String getRolCentral() { return user.rol(); }
    public Long getClienteId() { return user.clienteId(); }

    @Override public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }
    @Override public String getPassword() { return ""; }
    @Override public String getUsername() { return user.correo(); }
    @Override public boolean isAccountNonExpired() { return true; }
    @Override public boolean isAccountNonLocked() { return true; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled() { return true; }
}
