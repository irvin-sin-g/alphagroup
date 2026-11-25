package alpha.sistemaweb.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.UsuarioRequest;
import alpha.sistemaweb.dto.UsuarioResponse;
import alpha.sistemaweb.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService
            usuarioService;

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>>
            obtenerTodos() {

        return ResponseEntity.ok(
                usuarioService
                        .obtenerTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse>
            obtenerPorId(
                    @PathVariable
                    Long id) {

        return ResponseEntity.ok(
                usuarioService
                        .obtenerPorId(
                                id));
    }

    @PostMapping
    public ResponseEntity<UsuarioResponse>
            crear(
                    @Valid
                    @RequestBody
                    UsuarioRequest request) {

        return ResponseEntity
                .status(
                        HttpStatus.CREATED)
                .body(
                        usuarioService
                            .crear(
                                request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse>
            actualizar(
                    @PathVariable
                    Long id,
                    @Valid
                    @RequestBody
                    UsuarioRequest request,
                    Authentication authentication) {

        return ResponseEntity.ok(
                usuarioService
                        .actualizar(
                                id,
                                request,
                                authentication
                                    .getName()));
    }
}