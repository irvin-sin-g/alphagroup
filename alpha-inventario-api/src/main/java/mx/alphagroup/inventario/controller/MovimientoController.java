package mx.alphagroup.inventario.controller;

import mx.alphagroup.inventario.dto.MovimientoRequest;
import mx.alphagroup.inventario.dto.MovimientoResponse;
import mx.alphagroup.inventario.service.MovimientoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/movimientos")
public class MovimientoController {

    private final MovimientoService service;

    public MovimientoController(MovimientoService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MovimientoResponse registrar(@Valid @RequestBody MovimientoRequest request, Authentication auth) {
        return service.registrar(request, (mx.alphagroup.inventario.security.CentralUserPrincipal) auth.getPrincipal());
    }
}
