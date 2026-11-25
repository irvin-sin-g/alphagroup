package mx.alphagroup.inventario.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** RF-13 (salidas del periodo) y RF-14 (stock bajo incluido en el reporte). */
public record ReporteSemanalResponse(LocalDate desde, LocalDate hasta, LocalDateTime generado,
                                     List<LineaReporte> movimientos, long totalUnidadesDescontadas,
                                     List<SalidaPorMotivo> salidasPorMotivo, List<AlertaStockResponse> stockBajo,
                                     List<ProductoEliminado> productosEliminados) {
}
