import { API_COMPLEMENTARIOS, API_SERVICIOS } from "./config/urls.js";
import { cerrarSesionGlobal } from "./sesionGlobal.js";

let csrfToken = null;
export function establecerCsrfToken(token) { csrfToken = token || null; }

function construirUrl(ruta, base, proxy) {
  const path = ruta.startsWith("/") ? ruta : `/${ruta}`;
  const apiPath = path.replace(/^\/api(?=\/|$)/, "");
  return import.meta.env.DEV ? `${proxy}${apiPath}` : `${base.replace(/\/$/, "")}${apiPath}`;
}

async function request(ruta, { method = "GET", body } = {}, base, proxy) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase()) && csrfToken) headers["X-XSRF-TOKEN"] = csrfToken;
  let res;
  try {
    res = await fetch(construirUrl(ruta, base, proxy), {
      method, headers, credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No hay conexión con el servidor. Verifica que las APIs estén disponibles.");
  }
  if (res.status === 204) return null;
  const datos = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) cerrarSesionGlobal();
    const detalle = datos?.detalles?.length ? ` (${datos.detalles.join("; ")})` : "";
    throw new Error((datos?.mensaje ?? datos?.message ?? `Error ${res.status}`) + detalle);
  }
  return datos;
}

/** API del sistema complementario (inventario, citas y guardería). */
export function api(ruta, opciones) {
  return request(ruta, opciones, API_COMPLEMENTARIOS, "/api");
}

/** API principal de Irvin: autenticación central y sesión. */
export function apiServicios(ruta, opciones) {
  return request(ruta, opciones, API_SERVICIOS, "/servicios-api");
}

export async function obtenerCsrf() {
  const datos = await apiServicios("/api/auth/csrf");
  establecerCsrfToken(datos.token);
  return datos.token;
}
