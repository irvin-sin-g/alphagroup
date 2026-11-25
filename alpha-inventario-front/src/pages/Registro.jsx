import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** El alta se realiza en el backend principal de Irvin. */
export default function Registro() {
  const { registrar, usuario } = useAuth();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  async function alEnviar(e) {
    e.preventDefault();
    setError("");
    if (![nombre, apellidos, telefono, correo, clave, confirmar].every((v) => v.trim())) {
      setError("Completa todos los campos."); return;
    }
    if (!/^\+[1-9]\d{6,14}$/.test(telefono.trim())) {
      setError("Escribe el teléfono con lada internacional, por ejemplo +525512345678."); return;
    }
    if (clave.length < 8) { setError("La contraseña debe tener al menos 8 caracteres."); return; }
    if (clave !== confirmar) { setError("Las contraseñas no coinciden."); return; }
    setEnviando(true);
    try {
      await registrar({ nombre: nombre.trim(), apellidos: apellidos.trim(), telefono: telefono.trim(), correo: correo.trim(), password: clave, confirmarPassword: confirmar });
      navigate("/", { replace: true });
    } catch (err) { setError(err.message); }
    finally { setEnviando(false); }
  }

  return <main className="login"><section className="login-tarjeta">
    <h1>Crear cuenta</h1>
    <p className="apagado">Regístrate para agendar tus citas de fisioterapia y maderoterapia.</p>
    <form onSubmit={alEnviar} noValidate>
      <label className="campo"><span>Nombre</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={100} autoFocus /></label>
      <label className="campo"><span>Apellidos</span><input value={apellidos} onChange={(e) => setApellidos(e.target.value)} maxLength={100} /></label>
      <label className="campo"><span>Teléfono con lada internacional</span><input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+525512345678" maxLength={16} autoComplete="tel" /></label>
      <label className="campo"><span>Correo electrónico</span><input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="email" maxLength={100} /></label>
      <label className="campo"><span>Contraseña</span><input type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="new-password" /></label>
      <label className="campo"><span>Confirmar contraseña</span><input type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} autoComplete="new-password" /></label>
      {error && <p className="error-form" role="alert">{error}</p>}
      <button className="btn primario ancho" type="submit" disabled={enviando}>{enviando ? "Creando cuenta…" : "Crear cuenta"}</button>
    </form>
    <p className="login-pie apagado">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
  </section></main>;
}
