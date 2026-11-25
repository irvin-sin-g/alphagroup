package mx.alphagroup.inventario.controller;

import mx.alphagroup.inventario.dto.ReporteSemanalResponse;
import mx.alphagroup.inventario.service.ReporteService;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    private final ReporteService service;

    public ReporteController(ReporteService service) {
        this.service = service;
    }

    /** Sin parámetros: últimos 7 días. Con desde/hasta (AAAA-MM-DD): rango indicado. */
    @GetMapping("/semanal")
    public ReporteSemanalResponse semanal(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return service.semanal(desde, hasta);
    }
}
