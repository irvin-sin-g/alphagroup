package mx.alphagroup.inventario.controller;

import mx.alphagroup.inventario.dto.GuarderiaIngresoRequest;
import mx.alphagroup.inventario.dto.GuarderiaResponse;
import mx.alphagroup.inventario.service.GuarderiaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/guarderia")
public class GuarderiaController {

    private final GuarderiaService service;

    public GuarderiaController(GuarderiaService service) {
        this.service = service;
    }

    @GetMapping
    public List<GuarderiaResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GuarderiaResponse registrar(@Valid @RequestBody GuarderiaIngresoRequest request) {
        return service.registrar(request);
    }

    /** Confirma el egreso del menor: cambia el estado a EGRESADO y registra la hora del egreso. */
    @PutMapping("/{id}/egreso")
    public GuarderiaResponse confirmarEgreso(@PathVariable Long id) {
        return service.confirmarEgreso(id);
    }
}
