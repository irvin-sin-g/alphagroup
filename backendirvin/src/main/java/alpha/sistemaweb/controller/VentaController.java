package alpha.sistemaweb.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.VentaRequest;
import alpha.sistemaweb.dto.VentaResponse;
import alpha.sistemaweb.service.VentaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
public class VentaController {

    private final VentaService ventaService;

    @GetMapping
    public ResponseEntity<List<VentaResponse>>
            obtenerTodas() {

        return ResponseEntity.ok(
                ventaService.obtenerTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VentaResponse>
            obtenerPorId(
                    @PathVariable Long id) {

        return ResponseEntity.ok(
                ventaService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<VentaResponse>
            registrar(
                    @Valid
                    @RequestBody
                    VentaRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ventaService.registrar(
                                request));
    }
}