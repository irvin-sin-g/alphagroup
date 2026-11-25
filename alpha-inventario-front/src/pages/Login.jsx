import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { iniciarSesion, usuario } = useAuth();
  const navigate = useNavigate();
  const [usuarioField, setUsuarioField] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesión válida, no mostramos el formulario otra vez.
  if (usuario) {
    return <Navigate to="/" replace />;
  }

  async function alEnviar(e) {
    e.preventDefault();
    setError("");
    if (!usuarioField.trim() || !clave) {
      setError("Escribe tu usuario y contraseña.");
      return;
    }
    setEnviando(true);
    try {
      await iniciarSesion(usuarioField.trim(), clave);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <section className="login-tarjeta">
        <h1>ALPHA GROUP</h1>
        <p className="apagado">Inicia sesión para entrar a tu panel de ALPHA GROUP.</p>
        <form onSubmit={alEnviar} noValidate>
          <label className="campo">
            <span>Correo electrónico</span>
            <input
              type="email"
              value={usuarioField}
              onChange={(e) => setUsuarioField(e.target.value)}
              autoComplete="email"
              autoFocus
            />
          </label>
          <label className="campo">
            <span>Contraseña</span>
            <input
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error && (
            <p className="error-form" role="alert">
              {error}
            </p>
          )}
          <button className="btn primario ancho" type="submit" disabled={enviando}>
            {enviando ? "Entrando…" : "Iniciar sesión"}
          </button>
        </form>
        <p className="login-pie apagado">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </section>
    </main>
  );
}
