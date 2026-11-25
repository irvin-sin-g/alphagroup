package mx.alphagroup.inventario.service;

import mx.alphagroup.inventario.dto.AlertaStockResponse;
import mx.alphagroup.inventario.dto.LineaReporte;
import mx.alphagroup.inventario.dto.ProductoEliminado;
import mx.alphagroup.inventario.dto.ReporteSemanalResponse;
import mx.alphagroup.inventario.dto.ResumenMovimiento;
import mx.alphagroup.inventario.dto.SalidaPorMotivo;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.entity.TipoMovimiento;
import mx.alphagroup.inventario.repository.MovimientoRepository;
import mx.alphagroup.inventario.service.ProductoService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReporteService {

    private final MovimientoRepository movimientoRepository;
    private final ProductoService productoService;

    public ReporteService(MovimientoRepository movimientoRepository, ProductoService productoService) {
        this.movimientoRepository = movimientoRepository;
        this.productoService = productoService;
    }
    /**
     * RF-13 y RF-14. Por defecto cubre los últimos 7 días (incluyendo hoy); acepta un rango explícito
     * para regenerar periodos anteriores. Solo considera salidas (MERMA: retiros, daño, caducidad, otro).
     */
    @Transactional(readOnly = true)
    public ReporteSemanalResponse semanal(LocalDate inicio, LocalDate fin) {
        LocalDate hasta = fin != null ? fin : LocalDate.now();
        LocalDate desde = inicio != null ? inicio : hasta.minusDays(6);
        if (desde.isAfter(hasta)) {
            throw new NegocioException(HttpStatus.BAD_REQUEST, "La fecha de inicio no puede ser posterior a la de fin.");
        }
        LocalDateTime d = desde.atStartOfDay();
        LocalDateTime h = hasta.plusDays(1).atStartOfDay();

        List<ResumenMovimiento> resumen = movimientoRepository.resumenSalidas(d, h,
                List.of(TipoMovimiento.MERMA));

        Map<Long, String> nombres = new LinkedHashMap<>();
        Map<Long, Long> salidas = new HashMap<>();
        for (ResumenMovimiento r : resumen) {
            nombres.put(r.productoId(), r.producto());
            salidas.merge(r.productoId(), r.total(), Long::sum);
        }

        List<LineaReporte> lineas = nombres.entrySet().stream()
                .map(e -> {
                    long s = salidas.getOrDefault(e.getKey(), 0L);
                    return new LineaReporte(e.getKey(), e.getValue(), s, s);
                })
                .sorted((a, b) -> Long.compare(b.totalDescontado(), a.totalDescontado()))
                .toList();

        long totalUnidades = lineas.stream().mapToLong(LineaReporte::totalDescontado).sum();
        List<AlertaStockResponse> stockBajo = productoService.alertasStockBajo();
        List<SalidaPorMotivo> salidasPorMotivo = movimientoRepository.resumenMermaPorMotivo(d, h,
                List.of(TipoMovimiento.MERMA));

        // Productos eliminados (dañados o extraviados) durante el periodo.
        List<ProductoEliminado> eliminados = productoService.eliminadosEntre(d, h);

        return new ReporteSemanalResponse(desde, hasta, LocalDateTime.now(), lineas, totalUnidades,
                salidasPorMotivo, stockBajo, eliminados);
    }
}
