/** Catálogos y etiquetas del módulo de citas (mismos valores que los enums del back). */

export const SERVICIOS = [
  { valor: "FISIOTERAPIA", etiqueta: "Fisioterapia" },
  { valor: "MADEROTERAPIA", etiqueta: "Maderoterapia" },
];

export const OBJETIVOS = [
  { valor: "REDUCTIVO", etiqueta: "Reductivo" },
  { valor: "RELAJANTE", etiqueta: "Relajante" },
  { valor: "ESTETICO", etiqueta: "Estético" },
];

export const ESTADOS = ["PENDIENTE", "CONFIRMADA", "ATENDIDA", "CANCELADA"];

export const etiquetaServicio = (valor) => SERVICIOS.find((s) => s.valor === valor)?.etiqueta ?? valor;

export const etiquetaObjetivo = (valor) => OBJETIVOS.find((o) => o.valor === valor)?.etiqueta ?? "—";

export function etiquetaEstado(valor) {
  const mapa = {
    PENDIENTE: "Pendiente",
    CONFIRMADA: "Confirmada",
    ATENDIDA: "Atendida",
    CANCELADA: "Cancelada",
  };
  return mapa[valor] ?? valor;
}

/** Fecha y hora legibles: 12/11/2026 18:30. */
export function fechaHoraCita(valor) {
  if (!valor) return "—";
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return valor;
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
