package alpha.sistemaweb.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.MembresiaRequest;
import alpha.sistemaweb.dto.MembresiaResponse;
import alpha.sistemaweb.service.MembresiaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/membresias")
@RequiredArgsConstructor
public class MembresiaController {

    private final MembresiaService membresiaService;

    @GetMapping
    public ResponseEntity<List<MembresiaResponse>> obtenerTodas() {

        return ResponseEntity.ok(
                membresiaService.obtenerTodas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MembresiaResponse> obtenerPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                membresiaService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<MembresiaResponse> crear(
            @Valid @RequestBody MembresiaRequest request) {

        MembresiaResponse membresia =
                membresiaService.crear(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(membresia);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MembresiaResponse> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody MembresiaRequest request) {

        return ResponseEntity.ok(
                membresiaService.actualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id) {

        membresiaService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}