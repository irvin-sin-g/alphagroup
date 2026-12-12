package mx.alphagroup.inventario.security;

public record CentralSessionUser(Long id, String nombre, String correo, String rol, Long clienteId, String telefono) { }
