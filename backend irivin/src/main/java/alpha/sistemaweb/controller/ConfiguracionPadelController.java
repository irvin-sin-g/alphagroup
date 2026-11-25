package alpha.sistemaweb.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ConfiguracionPadelRequest;
import alpha.sistemaweb.dto.ConfiguracionPadelResponse;
import alpha.sistemaweb.service.ConfiguracionPadelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping(
    "/api/reservaciones/padel/configuracion"
)
@RequiredArgsConstructor
public class ConfiguracionPadelController {

    private final ConfiguracionPadelService service;

    @GetMapping
    public ResponseEntity<ConfiguracionPadelResponse>
            obtener() {

        return ResponseEntity.ok(
                service.obtener());
    }

    @PutMapping
    public ResponseEntity<ConfiguracionPadelResponse>
            actualizar(
                    @Valid
                    @RequestBody
                    ConfiguracionPadelRequest request) {

        return ResponseEntity.ok(
                service.actualizar(
                        request));
    }
}