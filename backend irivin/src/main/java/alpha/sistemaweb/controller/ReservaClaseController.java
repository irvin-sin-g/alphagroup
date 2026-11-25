package alpha.sistemaweb.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ClientePlanReservaResponse;
import alpha.sistemaweb.dto.CompraPlanReservaRequest;
import alpha.sistemaweb.dto.ReservaClaseRequest;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.service.ReservaClaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reservaciones/clases")
@RequiredArgsConstructor
public class ReservaClaseController {

    private final ReservaClaseService service;

    @PostMapping(
        "/clientes/{clienteId}/planes"
    )
    public ResponseEntity<ClientePlanReservaResponse>
            comprarPlan(
                    @PathVariable
                    Long clienteId,
                    @Valid
                    @RequestBody
                    CompraPlanReservaRequest request) {

        return ResponseEntity.ok(
                service.comprarPlan(
                        clienteId,
                        request));
    }

    @GetMapping(
        "/clientes/{clienteId}/planes"
    )
    public ResponseEntity<List<ClientePlanReservaResponse>>
            planesCliente(
                    @PathVariable
                    Long clienteId) {

        return ResponseEntity.ok(
                service.obtenerPlanesCliente(
                        clienteId));
    }

    @GetMapping("/disponibles")
    public ResponseEntity<List<SesionClaseResponse>>
            disponibles(
                    @RequestParam
                    TipoServicioReserva tipo,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate desde,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate hasta) {

        return ResponseEntity.ok(
                service.obtenerDisponibles(
                        tipo,
                        desde,
                        hasta));
    }

    @PostMapping("/reservas")
    public ResponseEntity<ReservaClaseResponse>
            reservar(
                    @Valid
                    @RequestBody
                    ReservaClaseRequest request) {

        return ResponseEntity.ok(
                service.reservar(
                        request));
    }

    @PutMapping(
        "/reservas/{id}/cancelar"
    )
    public ResponseEntity<Void>
            cancelar(
                    @PathVariable
                    Long id) {

        service.cancelar(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}