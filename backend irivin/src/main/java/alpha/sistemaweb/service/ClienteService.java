package alpha.sistemaweb.service;

import java.io.IOException;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.ClienteRequest;
import alpha.sistemaweb.dto.ClienteResponse;
import alpha.sistemaweb.model.Cliente;

public interface ClienteService {

    List<ClienteResponse> obtenerTodos();

    ClienteResponse obtenerPorId(Long id);

    ClienteResponse crear(ClienteRequest request);

    ClienteResponse actualizar(
            Long id,
            ClienteRequest request);

    void eliminar(Long id);

    void guardarFoto(
            Long id,
            MultipartFile foto) throws IOException;

    void eliminarFoto(Long id);

    Cliente obtenerClienteConFoto(Long id);
}