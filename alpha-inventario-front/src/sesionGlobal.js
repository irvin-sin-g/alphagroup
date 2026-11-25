// Puente para cerrar la sesión visible en React cuando una API responde 401.
let alCerrar = null;
export function registrarCierreSesion(fn) { alCerrar = fn; }
export function cerrarSesionGlobal() { alCerrar?.(); }
