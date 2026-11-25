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

import alpha.sistemaweb.dto.ProductoRequest;
import alpha.sistemaweb.dto.ProductoResponse;
import alpha.sistemaweb.service.ProductoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;

    @GetMapping
    public ResponseEntity<List<ProductoResponse>>
            obtenerTodos() {

        return ResponseEntity.ok(
                productoService.obtenerTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductoResponse>
            obtenerPorId(
                    @PathVariable Long id) {

        return ResponseEntity.ok(
                productoService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<ProductoResponse>
            crear(
                    @Valid
                    @RequestBody
                    ProductoRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        productoService.crear(
                                request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductoResponse>
            actualizar(
                    @PathVariable Long id,
                    @Valid
                    @RequestBody
                    ProductoRequest request) {

        return ResponseEntity.ok(
                productoService.actualizar(
                        id,
                        request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id) {

        productoService.eliminar(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}