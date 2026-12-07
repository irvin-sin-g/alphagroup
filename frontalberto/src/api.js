import { API_COMPLEMENTARIOS, API_SERVICIOS } from "./config/urls.js";
import { cerrarSesionGlobal } from "./sesionGlobal.js";

const COOKIE_COMPLEMENTARIOS =
  import.meta.env.VITE_CSRF_COOKIE_COMPLEMENTARIOS || "ALBERTO-XSRF-TOKEN";

function construirUrl(ruta, base) {
  const path = ruta.startsWith("/") ? ruta : `/${ruta}`;
  return `${base}${path.replace(/^\/api(?=\/|$)/, "")}`;
}

function tokenComplementarios() {
  const prefijo = `${COOKIE_COMPLEMENTARIOS}=`;
  const cookie = document.cookie.split(";").map((valor) => valor.trim())
    .find((valor) => valor.startsWith(prefijo));
  return cookie && decodeURIComponent(cookie.slice(prefijo.length));
}

async function request(ruta, { method = "GET", body } = {}, base, obtenerToken) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method.toUpperCase())) {
    const token = await obtenerToken();
    if (!token) throw new Error("No se obtuvo el token de seguridad. Recarga la página e inténtalo de nuevo.");
    headers["X-XSRF-TOKEN"] = token;
  }
  let res;
  try {
    res = await fetch(construirUrl(ruta, base), {
      method, headers, credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No hay conexión con el servidor. Verifica que las APIs estén disponibles.");
  }
  if (res.status === 204) return null;
  const datos = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) {
      if (base !== API_SERVICIOS) await apiServicios("/api/auth/me").catch(() => {});
      else if (ruta !== "/api/auth/logout") cerrarSesionGlobal();
    }
    const detalle = datos?.detalles?.length ? ` (${datos.detalles.join("; ")})` : "";
    const error = new Error((datos?.mensaje ?? datos?.message ?? `Error ${res.status}`) + detalle);
    error.status = res.status;
    throw error;
  }
  return datos;
}

/** API del sistema complementario (inventario, citas y guardería). */
export function api(ruta, opciones) {
  return request(ruta, opciones, API_COMPLEMENTARIOS, tokenComplementarios);
}

/** API principal de Irvin: autenticación central y sesión. */
export function apiServicios(ruta, opciones) {
  return request(ruta, opciones, API_SERVICIOS, obtenerCsrf);
}

async function obtenerCsrf() {
  const datos = await apiServicios("/api/auth/csrf");
  return datos?.token;
}
