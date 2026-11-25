package alpha.sistemaweb.service;

import java.util.List;

import alpha.sistemaweb.dto.UsuarioRequest;
import alpha.sistemaweb.dto.UsuarioResponse;

public interface UsuarioService {

    List<UsuarioResponse>
            obtenerTodos();

    UsuarioResponse obtenerPorId(
            Long id);

    UsuarioResponse crear(
            UsuarioRequest request);

    UsuarioResponse actualizar(
            Long id,
            UsuarioRequest request,
            String correoUsuarioActual);
}