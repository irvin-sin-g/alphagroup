package alpha.sistemaweb.service;

import alpha.sistemaweb.dto.RegistroClienteRequest;

public interface RegistroClienteService {

    void registrar(
            RegistroClienteRequest request);
}