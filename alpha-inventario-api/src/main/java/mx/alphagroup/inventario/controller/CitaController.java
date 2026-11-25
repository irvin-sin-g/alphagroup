package mx.alphagroup.inventario.controller;

import mx.alphagroup.inventario.dto.CitaRequest;
import mx.alphagroup.inventario.dto.CitaResponse;
import mx.alphagroup.inventario.dto.EstadoCitaRequest;
import mx.alphagroup.inventario.dto.UsuarioResponse;
import mx.alphagroup.inventario.service.CitaService;
import mx.alphagroup.inventario.security.CentralUserPrincipal;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/citas")
public class CitaController {

    private final CitaService service;

    public CitaController(CitaService service) {
        this.service = service;
    }

    /** Todas las citas: Gerente y Recepcionista. */
    @GetMapping
    public List<CitaResponse> listar() {
        return service.listar();
    }

    /** Historial del cliente autenticado. */
    @GetMapping("/mias")
    public List<CitaResponse> mias(Authentication auth) {
        return service.listarMias(principal(auth).getId());
    }

    /** Usuarios existentes para agendar a su nombre: Gerente y Recepcionista. */
    @GetMapping("/usuarios")
    public List<UsuarioResponse> usuarios(HttpServletRequest request) {
        return service.listarUsuarios(request.getHeader("Cookie"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CitaResponse crear(@Valid @RequestBody CitaRequest request, Authentication auth, HttpServletRequest httpRequest) {
        return service.crear(request, principal(auth), httpRequest.getHeader("Cookie"));
    }

    /** Confirma, cancela o marca como atendida una cita. */
    @PatchMapping("/{id}/estado")
    public CitaResponse cambiarEstado(@PathVariable Long id, @Valid @RequestBody EstadoCitaRequest request,
                                      Authentication auth) {
        return service.cambiarEstado(id, request.estado(), principal(auth));
    }

    private CentralUserPrincipal principal(Authentication auth) {
        return (CentralUserPrincipal) auth.getPrincipal();
    }
}
