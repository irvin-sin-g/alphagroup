package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.TipoMovimiento;

/** Fila agregada que devuelve la consulta del reporte (uso interno). */
public record ResumenMovimiento(Long productoId, String producto, TipoMovimiento tipo, Long total) {
}
