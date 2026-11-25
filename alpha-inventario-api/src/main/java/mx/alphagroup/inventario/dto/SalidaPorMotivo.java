package mx.alphagroup.inventario.dto;

/** Salida manual (MERMA) agregada por producto y motivo, para el desglose del reporte (RF-13). */
public record SalidaPorMotivo(Long productoId, String producto, String motivo, Long unidades) {
}
