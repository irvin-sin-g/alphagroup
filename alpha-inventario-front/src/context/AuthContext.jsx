import { createContext, useContext, useEffect, useState } from "react";
import { apiServicios, obtenerCsrf } from "../api.js";
import { registrarCierreSesion } from "../sesionGlobal.js";

const AuthContext = createContext(null);

function adaptarUsuario(usuario) {
  if (!usuario) return null;
  const roles = { ADMIN: "GERENTE", RECEPCIONISTA: "RECEPCIONISTA", CLIENTE: "USUARIO" };
  return {
    ...usuario,
    username: usuario.correo,
    nombreCompleto: usuario.nombre,
    rol: roles[usuario.rol] || usuario.rol,
  };
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    registrarCierreSesion(() => setUsuario(null));
    obtenerCsrf()
      .then(() => apiServicios("/api/auth/me"))
      .then((actual) => setUsuario(adaptarUsuario(actual)))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  async function iniciarSesion(correo, password) {
    await obtenerCsrf();
    const actual = await apiServicios("/api/auth/login", {
      method: "POST", body: { correo, password },
    });
    const normalizado = adaptarUsuario(actual);
    setUsuario(normalizado);
    return normalizado;
  }

  async function registrar(datos) {
    await obtenerCsrf();
    const actual = await apiServicios("/api/auth/registro", { method: "POST", body: datos });
    const normalizado = adaptarUsuario(actual);
    setUsuario(normalizado);
    return normalizado;
  }

  async function cerrarSesion() {
    setUsuario(null);
    try { await apiServicios("/api/auth/logout", { method: "POST" }); }
    catch { /* Aunque la sesión haya expirado, limpiamos el estado local. */ }
  }

  return <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, registrar, cerrarSesion }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
