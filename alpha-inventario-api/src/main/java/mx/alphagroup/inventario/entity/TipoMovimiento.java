package mx.alphagroup.inventario.entity;

public enum TipoMovimiento {
    /** Ingreso de mercancía (recepción de proveedor, alta inicial, corrección al alza). */
    ENTRADA,
    /** Salida generada automáticamente al registrar una venta. */
    SALIDA_VENTA,
    /** Salida de stock: retiro manual, producto dañado, caducado u otra causa (ver motivo). */
    MERMA
}
