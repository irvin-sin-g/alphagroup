package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.security.CentralSessionUser;

/** Usuario disponible para agendar una cita a su nombre desde recepción/gerencia. */
public record UsuarioResponse(Long id, String username, String nombreCompleto, String rol, String telefono) {
    public static UsuarioResponse from(CentralSessionUser u) {
        return new UsuarioResponse(u.id(), u.correo(), u.nombre(), "USUARIO", u.telefono());
    }
}
