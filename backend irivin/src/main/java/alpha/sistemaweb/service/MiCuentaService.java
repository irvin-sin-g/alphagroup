package alpha.sistemaweb.service;

import alpha.sistemaweb.dto.MiCuentaResponse;

public interface MiCuentaService {

    MiCuentaResponse obtener(
            String correo);
}