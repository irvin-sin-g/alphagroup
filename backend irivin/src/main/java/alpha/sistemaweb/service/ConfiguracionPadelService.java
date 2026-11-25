package alpha.sistemaweb.service;

import alpha.sistemaweb.dto.ConfiguracionPadelRequest;
import alpha.sistemaweb.dto.ConfiguracionPadelResponse;

public interface ConfiguracionPadelService {

    ConfiguracionPadelResponse obtener();

    ConfiguracionPadelResponse actualizar(
            ConfiguracionPadelRequest request);
}