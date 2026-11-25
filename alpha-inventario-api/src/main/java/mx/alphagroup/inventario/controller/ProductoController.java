package mx.alphagroup.inventario.controller;

import mx.alphagroup.inventario.dto.ProductoCreateRequest;
import mx.alphagroup.inventario.dto.ProductoResponse;
import mx.alphagroup.inventario.dto.ProductoUpdateRequest;
import mx.alphagroup.inventario.service.ProductoService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService service;

    public ProductoController(ProductoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProductoResponse> listar(@RequestParam(required = false) String q) {
        return service.listar(q);
    }

    /** Productos desactivados (status 0, baja lógica): solo existen en categorías de venta. */
    @GetMapping("/inactivos")
    public List<ProductoResponse> listarInactivos(@RequestParam(required = false) String q) {
        return service.listarInactivos(q);
    }

    @GetMapping("/{id}")
    public ProductoResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoResponse crear(@Valid @RequestBody ProductoCreateRequest request, Authentication auth) {
        return service.crear(request, (mx.alphagroup.inventario.security.CentralUserPrincipal) auth.getPrincipal());
    }

    @PutMapping("/{id}")
    public ProductoResponse actualizar(@PathVariable Long id, @Valid @RequestBody ProductoUpdateRequest request) {
        return service.actualizar(id, request);
    }

    /** Reactivación de un producto desactivado (status 0 → 1). Solo aplica a productos de venta. */
    @PutMapping("/{id}/activar")
    public ProductoResponse reactivar(@PathVariable Long id) {
        return service.reactivar(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void darDeBaja(@PathVariable Long id, @RequestParam(value = "motivo", required = false) String motivo) {
        service.darDeBaja(id, motivo);
    }
}
