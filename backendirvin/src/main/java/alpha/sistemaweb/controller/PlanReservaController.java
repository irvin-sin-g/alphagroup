package alpha.sistemaweb.controller;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.PatchMapping;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.PlanReservaRequest;
import alpha.sistemaweb.dto.PlanReservaResponse;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.service.PlanReservaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reservaciones/planes")
@RequiredArgsConstructor
public class PlanReservaController {

    private final PlanReservaService service;

    public record PrecioPlanRequest(@NotNull @DecimalMin("0.01")
            @Digits(integer = 8, fraction = 2) BigDecimal precio) {}

    @PatchMapping("/{id}/precio")
    public ResponseEntity<Void> actualizarPrecio(@PathVariable Long id,
            @Valid @RequestBody PrecioPlanRequest request) {
        service.actualizarPrecio(id, request.precio().doubleValue());
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<PlanReservaResponse>>
            obtenerTodos(
                    @RequestParam(
                        required = false)
                    TipoServicioReserva tipo) {

        if (tipo != null) {

            return ResponseEntity.ok(
                    service.obtenerPorServicio(
                            tipo));
        }

        return ResponseEntity.ok(
                service.obtenerTodos());
    }

    @PostMapping
    public ResponseEntity<PlanReservaResponse>
            crear(
                    @Valid
                    @RequestBody
                    PlanReservaRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        service.crear(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlanReservaResponse>
            actualizar(
                    @PathVariable Long id,
                    @Valid
                    @RequestBody
                    PlanReservaRequest request) {

        return ResponseEntity.ok(
                service.actualizar(
                        id,
                        request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void>
            eliminar(
                    @PathVariable Long id) {

        service.eliminar(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}
