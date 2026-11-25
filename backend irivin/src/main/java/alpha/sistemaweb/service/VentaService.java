package alpha.sistemaweb.service;

import java.util.List;

import alpha.sistemaweb.dto.VentaRequest;
import alpha.sistemaweb.dto.VentaResponse;

public interface VentaService {

    VentaResponse registrar(VentaRequest request);

    List<VentaResponse> obtenerTodas();

    VentaResponse obtenerPorId(Long id);
}