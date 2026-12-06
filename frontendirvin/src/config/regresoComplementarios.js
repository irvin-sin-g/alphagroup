import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { FRONT_COMPLEMENTARIOS } from "./urls";

export function useRegresoComplementarios(usuario) {
    const { search } = useLocation();
    const next = new URLSearchParams(search).get("next");
    let regreso;
    if (next) {
        try {
            const base = new URL(FRONT_COMPLEMENTARIOS, window.location.origin);
            const destino = new URL(next, window.location.origin);
            const prefijo = base.pathname.replace(/\/$/, "");
            const rutas = ["/inventario", "/reportes", "/reportes/inventario", "/guarderia", "/citas", "/agendar", "/mi-cuenta/citas"];
            if (destino.origin === base.origin && rutas.some(ruta => destino.pathname === prefijo + ruta)) {
                regreso = destino.href;
            }
        } catch {
            // An invalid URL can be ignored and the normal landing page used.
        }
    }
    useEffect(() => {
        if (usuario && regreso) window.location.replace(regreso);
    }, [usuario, regreso]);
    return regreso ? "?next=" + encodeURIComponent(regreso) : "";
}
