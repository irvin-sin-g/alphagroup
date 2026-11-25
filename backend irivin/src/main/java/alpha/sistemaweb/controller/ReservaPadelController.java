package alpha.sistemaweb.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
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

import alpha.sistemaweb.dto.ReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaPadelResponse;
import alpha.sistemaweb.model.CanchaPadel;
import alpha.sistemaweb.service.ReservaPadelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reservaciones/padel")
@RequiredArgsConstructor
public class ReservaPadelController {

    private final ReservaPadelService service;

    @GetMapping("/canchas")
    public ResponseEntity<List<CanchaPadel>>
            obtenerCanchas() {

        return ResponseEntity.ok(
                service.obtenerCanchas());
    }

    @PostMapping("/reservas")
    public ResponseEntity<ReservaPadelResponse>
            reservar(
                    @Valid
                    @RequestBody
                    ReservaPadelRequest request) {

        return ResponseEntity.ok(
                service.reservar(
                    request));
    }

    @GetMapping("/reservas")
    public ResponseEntity<List<ReservaPadelResponse>>
            reservas(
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
                service.obtenerReservas(
                    desde,
                    hasta));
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

    @DeleteMapping(
        "/reservas/{id}"
    )
    public ResponseEntity<Void>
            eliminar(
                    @PathVariable
                    Long id) {

        service.eliminar(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}