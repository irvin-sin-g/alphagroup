/** Formato de moneda para México (usado por la tabla de inventario y la exportación a PDF). */
export const dinero = (n) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(n ?? 0);
