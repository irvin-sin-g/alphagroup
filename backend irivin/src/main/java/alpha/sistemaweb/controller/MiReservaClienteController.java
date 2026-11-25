package alpha.sistemaweb.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ConfiguracionPadelResponse;
import alpha.sistemaweb.dto.MiReservaClaseRequest;
import alpha.sistemaweb.dto.MiReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.ReservaPadelResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.CanchaPadel;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.service.MiReservaClienteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/mi-cuenta/reservas")
@RequiredArgsConstructor
public class MiReservaClienteController {

    private final MiReservaClienteService
            service;

    /* =====================================================
       CLASES
    ===================================================== */

    @GetMapping("/clases/disponibles")
    public ResponseEntity<List<SesionClaseResponse>>
            clasesDisponibles(
                    @RequestParam
                    TipoServicioReserva tipo,

                    @RequestParam
                    @DateTimeFormat(
                        iso = DateTimeFormat.ISO.DATE
                    )
                    LocalDate desde,

                    @RequestParam
                    @DateTimeFormat(
                        iso = DateTimeFormat.ISO.DATE
                    )
                    LocalDate hasta) {

        return ResponseEntity.ok(
                service.obtenerClasesDisponibles(
                        tipo,
                        desde,
                        hasta));
    }

    @GetMapping("/clases")
    public ResponseEntity<List<ReservaClaseResponse>>
            misReservasClase(
                    Authentication authentication) {

        return ResponseEntity.ok(
                service.obtenerMisReservasClase(
                        authentication.getName()));
    }

    @PostMapping("/clases")
    public ResponseEntity<ReservaClaseResponse>
            reservarClase(
                    Authentication authentication,
                    @Valid
                    @RequestBody
                    MiReservaClaseRequest request) {

        return ResponseEntity.ok(
                service.reservarClase(
                        authentication.getName(),
                        request));
    }

    @PutMapping("/clases/{id}/cancelar")
    public ResponseEntity<Void>
            cancelarClase(
                    Authentication authentication,
                    @PathVariable
                    Long id) {

        service.cancelarReservaClase(
                authentication.getName(),
                id);

        return ResponseEntity
                .noContent()
                .build();
    }

    /* =====================================================
       PÁDEL
    ===================================================== */

    @GetMapping("/padel/canchas")
    public ResponseEntity<List<CanchaPadel>>
            canchasPadel() {

        return ResponseEntity.ok(
                service.obtenerCanchasPadel());
    }

    @GetMapping("/padel/configuracion")
    public ResponseEntity<ConfiguracionPadelResponse>
            configuracionPadel() {

        return ResponseEntity.ok(
                service.obtenerConfiguracionPadel());
    }

    @GetMapping("/padel")
    public ResponseEntity<List<ReservaPadelResponse>>
            misReservasPadel(
                    Authentication authentication) {

        return ResponseEntity.ok(
                service.obtenerMisReservasPadel(
                        authentication.getName()));
    }

    @PostMapping("/padel")
    public ResponseEntity<ReservaPadelResponse>
            reservarPadel(
                    Authentication authentication,
                    @Valid
                    @RequestBody
                    MiReservaPadelRequest request) {

        return ResponseEntity.ok(
                service.reservarPadel(
                        authentication.getName(),
                        request));
    }

    @PutMapping("/padel/{id}/cancelar")
    public ResponseEntity<Void>
            cancelarPadel(
                    Authentication authentication,
                    @PathVariable
                    Long id) {

        service.cancelarReservaPadel(
                authentication.getName(),
                id);

        return ResponseEntity
                .noContent()
                .build();
    }
}