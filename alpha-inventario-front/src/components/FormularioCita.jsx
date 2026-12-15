import { useState } from "react";
import { OBJETIVOS, SERVICIOS } from "../citas.js";

const APERTURA = 9 * 60;
const CIERRE = 21 * 60;
const INTERVALO = 30;
const HORARIOS = Array.from({ length: (CIERRE - APERTURA) / INTERVALO + 1 }, (_, indice) => {
  const minutosDelDia = APERTURA + indice * INTERVALO;
  const hora = Math.floor(minutosDelDia / 60);
  const minutos = String(minutosDelDia % 60).padStart(2, "0");
  return {
    valor: String(hora).padStart(2, "0") + ":" + minutos,
    etiqueta: (hora % 12 || 12) + ":" + minutos + (hora < 12 ? " a. m." : " p. m."),
  };
});
const fechaHoraSede = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Mexico_City",
  dateStyle: "short",
  timeStyle: "short",
});

function hoyLocal() {
  return fechaHoraSede.format(new Date()).split(" ")[0];
}

/**
 * Formulario de cita reutilizado por el cliente ("Agendar cita") y por el personal
 * (modal "Nueva cita"). Cambia los campos según el servicio y envía el cuerpo a `onEnviar`.
 * Si `mostrarTitular` es true se ofrece agendar a nombre de un usuario existente o de un
 * cliente sin cuenta.
 */
export default function FormularioCita({
  onEnviar,
  textoBoton = "Agendar cita",
  enviando = false,
  mostrarTitular = false,
  usuarios = [],
  clienteActual = null,
}) {
  const [servicio, setServicio] = useState("FISIOTERAPIA");
  const [error, setError] = useState("");
  const [titularId, setTitularId] = useState("");
  const contacto = mostrarTitular
    ? usuarios.find(usuario => String(usuario.id) === titularId)
    : clienteActual;
  const usaFicha = mostrarTitular ? titularId !== "" : Boolean(clienteActual);
  const datosFichaIncompletos = usaFicha && (!contacto?.nombreCompleto?.trim() || !contacto?.telefono?.trim());
  const [version, setVersion] = useState(0); // al cambiar, remonta el form y lo limpia

  async function alEnviar(e) {
    e.preventDefault();
    setError("");
    if (datosFichaIncompletos) return;
    const f = new FormData(e.target);
    const fecha = f.get("fecha");
    const hora = f.get("hora");
    if (!HORARIOS.some(horario => horario.valor === hora)) {
      setError("Selecciona un horario de la lista.");
      return;
    }
    if (!fecha || !hora || fecha + " " + hora <= fechaHoraSede.format(new Date())) {
      setError("Elige una fecha y una hora futuras.");
      return;
    }

    const cuerpo = {
      servicio,
      fecha,
      hora,
      observaciones: (f.get("observaciones") || "").trim() || null,
    };
    if (!usaFicha) {
      cuerpo.nombreCompleto = (f.get("nombreCompleto") || "").trim();
      cuerpo.telefono = (f.get("telefono") || "").trim();
    }
    if (mostrarTitular && titularId) cuerpo.usuarioId = Number(titularId);

    if (servicio === "FISIOTERAPIA") {
      cuerpo.zonaAfectada = (f.get("zonaAfectada") || "").trim();
      cuerpo.motivoConsulta = (f.get("motivoConsulta") || "").trim();
      cuerpo.nivelDolor = Number(f.get("nivelDolor"));
      cuerpo.cirugiasLesiones = (f.get("cirugiasLesiones") || "").trim();
    } else {
      cuerpo.zonaTrabajar = (f.get("zonaTrabajar") || "").trim();
      cuerpo.objetivo = f.get("objetivo");
      cuerpo.condicionesMedicas = (f.get("condicionesMedicas") || "").trim();
    }

    try {
      await onEnviar(cuerpo);
      setTitularId("");
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form key={version} className="formulario" onSubmit={alEnviar}>
      <div className="campos-fila">
        <label className="campo">
          <span>Servicio *</span>
          <select name="servicio" value={servicio} onChange={(e) => setServicio(e.target.value)} required>
            {SERVICIOS.map((s) => (
              <option key={s.valor} value={s.valor}>
                {s.etiqueta}
              </option>
            ))}
          </select>
        </label>
        {mostrarTitular && (
          <label className="campo">
            <span>A nombre de</span>
            <select name="usuarioId" value={titularId} onChange={(e) => setTitularId(e.target.value)}>
              <option value="">Cliente sin cuenta</option>
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombreCompleto} ({u.username})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="campos-fila">
        <label className="campo">
          <span>Fecha *</span>
          <input name="fecha" type="date" min={hoyLocal()} required />
        </label>
        <label className="campo">
          <span>Hora *</span>
          <select name="hora" defaultValue="" required>
            <option value="" disabled>Selecciona un horario</option>
            {HORARIOS.map(({ valor, etiqueta }) => (
              <option key={valor} value={valor}>{etiqueta}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="campos-fila" key={titularId}>
        <label className="campo">
          <span>Nombre completo *</span>
          <input name="nombreCompleto" defaultValue={contacto?.nombreCompleto ?? ""} readOnly={usaFicha} required={!usaFicha} maxLength={120} placeholder="Nombre del paciente" />
        </label>
        <label className="campo">
          <span>Teléfono *</span>
          <input name="telefono" defaultValue={contacto?.telefono ?? ""} readOnly={usaFicha} required={!usaFicha} maxLength={30} placeholder="Ej. 5551234567" />
        </label>
      </div>

      {datosFichaIncompletos && (
        <p className="error-form" role="status">
          La ficha del cliente debe tener nombre y teléfono para agendar. Actualiza esos datos en Clientes.
        </p>
      )}

      {servicio === "FISIOTERAPIA" ? (
        <>
          <label className="campo">
            <span>Zona afectada *</span>
            <input name="zonaAfectada" required maxLength={120} placeholder="Ej. Rodilla derecha, zona lumbar…" />
          </label>
          <label className="campo">
            <span>Motivo de consulta o diagnóstico previo *</span>
            <textarea name="motivoConsulta" required maxLength={500} placeholder="Describe el dolor o diagnóstico" />
          </label>
          <div className="campos-fila">
            <label className="campo">
              <span>Nivel de dolor (1-10) *</span>
              <input name="nivelDolor" type="number" min={1} max={10} defaultValue={1} required />
            </label>
            <label className="campo">
              <span>Cirugías o lesiones previas *</span>
              <input name="cirugiasLesiones" required maxLength={500} placeholder="Si no aplica, escribe Ninguna" />
            </label>
          </div>
        </>
      ) : (
        <>
          <label className="campo">
            <span>Zona a trabajar *</span>
            <input name="zonaTrabajar" required maxLength={120} placeholder="Ej. Abdomen, piernas, glúteos…" />
          </label>
          <label className="campo">
            <span>Objetivo *</span>
            <select name="objetivo" required defaultValue="">
              <option value="" disabled>
                Selecciona el objetivo…
              </option>
              {OBJETIVOS.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Condiciones médicas o contraindicaciones *</span>
            <textarea
              name="condicionesMedicas"
              required
              maxLength={500}
              placeholder="Embarazo, várices, alergias… Si no aplica, escribe Ninguna"
            />
          </label>
        </>
      )}

      <label className="campo">
        <span>Observaciones</span>
        <textarea name="observaciones" maxLength={500} placeholder="Información adicional (opcional)" />
      </label>

      {error && (
        <p className="error-form" role="alert">
          {error}
        </p>
      )}

      <div className="acciones-formulario">
        <button type="submit" className="btn primario" disabled={enviando || datosFichaIncompletos}>
          {enviando ? "Guardando…" : textoBoton}
        </button>
      </div>
    </form>
  );
}
