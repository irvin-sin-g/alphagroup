import { useAuth as useModuleAuth } from "../context/AuthContext.jsx";

export function useAuth() {
  const auth = useModuleAuth();
  const usuario = auth.usuario;
  const roles = { GERENTE: "ADMIN", USUARIO: "CLIENTE" };
  return {
    ...auth,
    usuario: usuario && { ...usuario, rol: roles[usuario.rol] || usuario.rol },
  };
}
