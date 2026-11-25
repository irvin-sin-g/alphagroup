package mx.alphagroup.inventario.dto;

/** Fila del reporte: salidas del periodo (retiros y mermas) por producto. */
public record LineaReporte(Long productoId, String producto, long unidadesSalidas, long totalDescontado) {
}
