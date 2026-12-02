import { createContext, useContext, useEffect, useState } from "react";
import { apiServicios } from "../api.js";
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
    function cargarSesion() {
      apiServicios("/api/auth/me")
        .then((actual) => setUsuario(adaptarUsuario(actual)))
        .catch(() => setUsuario(null))
        .finally(() => setCargando(false));
    }
    function verificarAlVolver(evento) {
      if (evento.persisted) cargarSesion();
    }
    cargarSesion();
    window.addEventListener("pageshow", verificarAlVolver);
    return () => {
      registrarCierreSesion(null);
      window.removeEventListener("pageshow", verificarAlVolver);
    };
  }, []);

  async function iniciarSesion(correo, password) {
    const actual = await apiServicios("/api/auth/login", {
      method: "POST", body: { correo, password },
    });
    const normalizado = adaptarUsuario(actual);
    setUsuario(normalizado);
    return normalizado;
  }

  async function registrar(datos) {
    const actual = await apiServicios("/api/auth/registro", { method: "POST", body: datos });
    const normalizado = adaptarUsuario(actual);
    setUsuario(normalizado);
    return normalizado;
  }

  async function cerrarSesion() {
    try {
      await apiServicios("/api/auth/logout", { method: "POST" });
    } catch (error) {
      if (error.status !== 401) throw error;
    }
    setUsuario(null);
  }

  return <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, registrar, cerrarSesion }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
