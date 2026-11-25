const quitarBarraFinal = (valor) => valor.replace(/\/$/, "");

export const API_SERVICIOS = quitarBarraFinal(
  import.meta.env.VITE_API_SERVICIOS || "http://localhost:8080/api",
);
export const API_COMPLEMENTARIOS = quitarBarraFinal(
  import.meta.env.VITE_API_COMPLEMENTARIOS || "http://localhost:8081/api",
);
export const FRONT_SERVICIOS = quitarBarraFinal(
  import.meta.env.VITE_FRONT_SERVICIOS || "http://localhost:5173",
);
export const FRONT_COMPLEMENTARIOS = quitarBarraFinal(
  import.meta.env.VITE_FRONT_COMPLEMENTARIOS || "http://localhost:5174",
);
