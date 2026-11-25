package alpha.sistemaweb.service;

import java.util.List;

import alpha.sistemaweb.dto.MembresiaRequest;
import alpha.sistemaweb.dto.MembresiaResponse;


public interface MembresiaService {

    List<MembresiaResponse> obtenerTodas();

    MembresiaResponse obtenerPorId(Long id);

    MembresiaResponse crear(MembresiaRequest request);

    MembresiaResponse actualizar(Long id, MembresiaRequest request);

    void eliminar(Long id);
}