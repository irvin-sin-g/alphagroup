import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import FormularioCita from "../components/FormularioCita.jsx";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/toast.jsx";
import { etiquetaEstado, etiquetaServicio, fechaHoraCita } from "../citas.js";

/**
 * Pantalla del rol USUARIO: formulario para agendar una cita de fisioterapia o
 * maderoterapia e historial de sus propias citas. Desde el historial solo puede
 * cancelar las citas que sigan PENDIENTES.
 */
export default function AgendarCita() {
  const { usuario } = useAuth();
  const [citas, setCitas] = useState(null); // null = cargando
  const [enviando, setEnviando] = useState(false);
  const [porCancelar, setPorCancelar] = useState(null);
  const { muestraToast } = useToast();

  const cargaCitas = useCallback(async () => {
    try {
      setCitas(await api("/api/citas/mias"));
    } catch (err) {
      muestraToast(err.message, "error");
      setCitas([]);
    }
  }, [muestraToast]);

  useEffect(() => {
    cargaCitas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function agendaCita(cuerpo) {
    setEnviando(true);
    try {
      const creada = await api("/api/citas", { method: "POST", body: cuerpo });
      muestraToast(`Cita de ${etiquetaServicio(creada.servicio)} agendada para el ${fechaHoraCita(creada.fechaHora)}.`, "ok");
      await cargaCitas();
    } finally {
      setEnviando(false);
    }
  }

  async function cancelaCita(e) {
    e.preventDefault();
    try {
      await api(`/api/citas/${porCancelar.id}/estado`, { method: "PATCH", body: { estado: "CANCELADA" } });
      muestraToast("Cita cancelada.", "ok");
      setPorCancelar(null);
      await cargaCitas();
    } catch (err) {
      muestraToast(err.message, "error");
      setPorCancelar(null);
    }
  }

  return (
    <>
      <div className="pagina-cabecera">
        <div>
          <h1>Agendar cita</h1>
          <p className="apagado">Elige el servicio, completa tus datos y reserva tu horario.</p>
        </div>
      </div>

      <div className="dos-columnas">
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <h2>Nueva cita</h2>
          </div>
          <FormularioCita clienteActual={usuario} onEnviar={agendaCita} enviando={enviando} textoBoton="Agendar cita" />
        </section>

        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <h2>Mis citas</h2>
          </div>
          {citas === null ? (
            <p className="apagado">Cargando tus citas…</p>
          ) : citas.length === 0 ? (
            <p className="apagado">Todavía no tienes citas agendadas.</p>
          ) : (
            <div className="tabla-contenedor tabla-scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Servicio</th>
                    <th>Fecha y hora</th>
                    <th>Estado</th>
                    <th aria-label="Acciones"></th>
                  </tr>
                </thead>
                <tbody>
                  {citas.map((c) => (
                    <tr key={c.id}>
                      <td>{etiquetaServicio(c.servicio)}</td>
                      <td>{fechaHoraCita(c.fechaHora)}</td>
                      <td>
                        <span className={`badge ${c.estado.toLowerCase()}`}>{etiquetaEstado(c.estado)}</span>
                      </td>
                      <td className="acciones">
                        {c.estado === "PENDIENTE" ? (
                          <button className="btn chica peligro" onClick={() => setPorCancelar(c)}>
                            Cancelar
                          </button>
                        ) : (
                          <span className="apagado">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {porCancelar && (
        <Modal titulo="Cancelar cita" onCerrar={() => setPorCancelar(null)}>
          <p>
            ¿Cancelar tu cita de <strong>{etiquetaServicio(porCancelar.servicio)}</strong> del{" "}
            <strong>{fechaHoraCita(porCancelar.fechaHora)}</strong>?
          </p>
          <form className="formulario" onSubmit={cancelaCita}>
            <div className="acciones-formulario">
              <button type="button" className="btn fantasma" onClick={() => setPorCancelar(null)}>
                Volver
              </button>
              <button type="submit" className="btn peligro">
                Cancelar cita
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
