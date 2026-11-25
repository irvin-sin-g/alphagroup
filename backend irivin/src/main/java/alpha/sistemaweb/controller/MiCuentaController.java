package alpha.sistemaweb.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.MiCuentaResponse;
import alpha.sistemaweb.service.MiCuentaService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/mi-cuenta")
@RequiredArgsConstructor
public class MiCuentaController {

    private final MiCuentaService
            miCuentaService;

    @GetMapping
    public ResponseEntity<MiCuentaResponse>
            obtener(
                    Authentication authentication) {

        return ResponseEntity.ok(
                miCuentaService
                        .obtener(
                                authentication
                                    .getName()));
    }
}