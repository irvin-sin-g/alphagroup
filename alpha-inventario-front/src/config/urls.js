const quitarBarraFinal = (valor) => valor.replace(/\/$/, "");

export const API_SERVICIOS = quitarBarraFinal(
  import.meta.env.VITE_API_SERVICIOS || "/servicios-api",
);
export const API_COMPLEMENTARIOS = quitarBarraFinal(
  import.meta.env.VITE_API_COMPLEMENTARIOS || "/api",
);
export const FRONT_SERVICIOS = quitarBarraFinal(
  import.meta.env.VITE_FRONT_SERVICIOS || (import.meta.env.DEV ? "http://localhost:5173" : "/"),
);
export const FRONT_COMPLEMENTARIOS = quitarBarraFinal(
  import.meta.env.VITE_FRONT_COMPLEMENTARIOS || import.meta.env.BASE_URL,
);

export function urlServicios(path = "/", next) {
  return FRONT_SERVICIOS + path + (next ? "?next=" + encodeURIComponent(next) : "");
}

export function urlComplementarios(path) {
  return FRONT_COMPLEMENTARIOS + path;
}
