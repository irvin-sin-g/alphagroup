package mx.alphagroup.inventario.entity;

public enum TipoMovimiento {
    /** Ingreso de mercancía (recepción de proveedor, alta inicial, corrección al alza). */
    ENTRADA,
    /** LEGADO: ya no se usa; las salidas manuales se registran como MERMA con su motivo. */
    @Deprecated
    SALIDA_VENTA,
    /** Salida de stock: retiro manual, producto dañado, caducado u otra causa (ver motivo). */
    MERMA
}
