package alpha.sistemaweb.controller;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ReporteClientesResponse;
import alpha.sistemaweb.dto.ReporteClasesResponse;
import alpha.sistemaweb.dto.ReporteMembresiasResponse;
import alpha.sistemaweb.dto.ReportePadelResponse;
import alpha.sistemaweb.dto.ReporteResumenResponse;
import alpha.sistemaweb.dto.ReporteVentasResponse;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.service.ReporteService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService service;

    @GetMapping("/resumen")
    public ResponseEntity<ReporteResumenResponse>
            resumen(
                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate inicio,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate fin) {

        return ResponseEntity.ok(
                service.resumen(
                    inicio,
                    fin));
    }

    @GetMapping("/ventas")
    public ResponseEntity<ReporteVentasResponse>
            ventas(
                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate inicio,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate fin) {

        return ResponseEntity.ok(
                service.ventas(
                    inicio,
                    fin));
    }

    @GetMapping("/membresias")
    public ResponseEntity<ReporteMembresiasResponse>
            membresias(
                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate inicio,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate fin) {

        return ResponseEntity.ok(
                service.membresias(
                    inicio,
                    fin));
    }

    @GetMapping("/reservaciones/clases")
    public ResponseEntity<ReporteClasesResponse>
            clases(
                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate inicio,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate fin,

                    @RequestParam(
                        required = false
                    )
                    TipoServicioReserva tipo) {

        return ResponseEntity.ok(
                service.clases(
                    inicio,
                    fin,
                    tipo));
    }

    @GetMapping("/reservaciones/padel")
    public ResponseEntity<ReportePadelResponse>
            padel(
                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate inicio,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate fin) {

        return ResponseEntity.ok(
                service.padel(
                    inicio,
                    fin));
    }

    @GetMapping("/clientes")
    public ResponseEntity<ReporteClientesResponse>
            clientes(
                    @RequestParam(required = false)
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate fecha) {

        return ResponseEntity.ok(
                service.clientes(
                    fecha == null ? LocalDate.now() : fecha));
    }
}