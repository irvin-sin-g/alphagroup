import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import FormularioCita from "../components/FormularioCita.jsx";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/toast.jsx";
import {
  ESTADOS,
  SERVICIOS,
  etiquetaEstado,
  etiquetaObjetivo,
  etiquetaServicio,
  fechaHoraCita,
} from "../citas.js";

/**
 * Vista de Gerente y Recepcionista: todas las citas con filtros por servicio, estado y
 * fecha. Permite crear citas a nombre de un usuario existente o de un cliente sin cuenta,
 * y confirmar, cancelar o marcar como atendida cada cita.
 */
export default function Citas() {
  const [citas, setCitas] = useState(null); // null = cargando
  const [usuarios, setUsuarios] = useState([]);
  const [filtros, setFiltros] = useState({ servicio: "", estado: "", fecha: "" });
  const [modalNueva, setModalNueva] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [procesando, setProcesando] = useState(null); // id de la cita con acción en curso
  const { muestraToast } = useToast();

  const cargaCitas = useCallback(async () => {
    try {
      setCitas(await api("/api/citas"));
    } catch (err) {
      muestraToast(err.message, "error");
      setCitas([]);
    }
  }, [muestraToast]);

  useEffect(() => {
    cargaCitas();
    api("/api/citas/usuarios")
      .then(setUsuarios)
      .catch(() => setUsuarios([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function creaCita(cuerpo) {
    setEnviando(true);
    try {
      const creada = await api("/api/citas", { method: "POST", body: cuerpo });
      muestraToast(`Cita de ${etiquetaServicio(creada.servicio)} agendada para el ${fechaHoraCita(creada.fechaHora)}.`, "ok");
      setModalNueva(false);
      await cargaCitas();
    } finally {
      setEnviando(false);
    }
  }

  async function cambiaEstado(cita, estado) {
    setProcesando(cita.id);
    try {
      await api(`/api/citas/${cita.id}/estado`, { method: "PATCH", body: { estado } });
      const mensajes = {
        CONFIRMADA: "Cita confirmada.",
        ATENDIDA: "Cita marcada como atendida.",
        CANCELADA: "Cita cancelada.",
      };
      muestraToast(mensajes[estado], "ok");
      setDetalle(null);
      await cargaCitas();
    } catch (err) {
      muestraToast(err.message, "error");
    } finally {
      setProcesando(null);
    }
  }

  /** Citas visibles según los filtros de servicio, estado y fecha. */
  function citasVisibles() {
    if (!citas) return null;
    return citas.filter(
      (c) =>
        (!filtros.servicio || c.servicio === filtros.servicio) &&
        (!filtros.estado || c.estado === filtros.estado) &&
        (!filtros.fecha || (c.fechaHora || "").slice(0, 10) === filtros.fecha)
    );
  }

  const lista = citasVisibles();
  const hayFiltros = filtros.servicio || filtros.estado || filtros.fecha;

  return (
    <>
      <div className="pagina-cabecera">
        <div>
          <h1>Citas</h1>
          <p className="apagado">Consulta las citas de fisioterapia y maderoterapia y actualiza su estado.</p>
        </div>
        <div className="acciones-cabecera">
          <button className="btn primario" onClick={() => setModalNueva(true)}>
            + Nueva cita
          </button>
        </div>
      </div>

      <section className="tarjeta">
        <div className="filtros-citas">
          <label className="campo">
            <span>Servicio</span>
            <select
              value={filtros.servicio}
              onChange={(e) => setFiltros({ ...filtros, servicio: e.target.value })}
            >
              <option value="">Todos</option>
              {SERVICIOS.map((s) => (
                <option key={s.valor} value={s.valor}>
                  {s.etiqueta}
                </option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Estado</span>
            <select
              value={filtros.estado}
              onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {etiquetaEstado(e)}
                </option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Fecha</span>
            <input
              type="date"
              value={filtros.fecha}
              onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })}
            />
          </label>
          {hayFiltros && (
            <div className="campo">
              <span>&nbsp;</span>
              <button
                type="button"
                className="btn fantasma"
                onClick={() => setFiltros({ servicio: "", estado: "", fecha: "" })}
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </div>

        {lista === null ? (
          <p className="apagado">Cargando citas…</p>
        ) : lista.length === 0 ? (
          <p className="apagado">
            {hayFiltros
              ? "No hay citas que coincidan con los filtros."
              : "Todavía no hay citas agendadas. Usa «+ Nueva cita» para registrar la primera."}
          </p>
        ) : (
          <div className="tabla-contenedor tabla-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Cuenta</th>
                  <th>Servicio</th>
                  <th>Fecha y hora</th>
                  <th>Estado</th>
                  <th aria-label="Detalle"></th>
                  <th aria-label="Acciones"></th>
                </tr>
              </thead>
              <tbody>
                {lista.map((c) => (
                  <tr key={c.id}>
                    <td>{c.nombreCompleto}</td>
                    <td>{c.usuarioUsername ? `${c.usuarioNombre} (${c.usuarioUsername})` : "Cliente sin cuenta"}</td>
                    <td>{etiquetaServicio(c.servicio)}</td>
                    <td>{fechaHoraCita(c.fechaHora)}</td>
                    <td>
                      <span className={`badge ${c.estado.toLowerCase()}`}>{etiquetaEstado(c.estado)}</span>
                    </td>
                    <td className="acciones">
                      <button className="btn chica" onClick={() => setDetalle(c)}>
                        Ver datos
                      </button>
                    </td>
                    <td className="acciones">
                      {c.estado === "PENDIENTE" && (
                        <button
                          className="btn chica entrada"
                          disabled={procesando === c.id}
                          onClick={() => cambiaEstado(c, "CONFIRMADA")}
                        >
                          Confirmar
                        </button>
                      )}
                      {(c.estado === "PENDIENTE" || c.estado === "CONFIRMADA") && (
                        <button
                          className="btn chica"
                          disabled={procesando === c.id}
                          onClick={() => cambiaEstado(c, "ATENDIDA")}
                        >
                          Marcar atendida
                        </button>
                      )}
                      {(c.estado === "PENDIENTE" || c.estado === "CONFIRMADA") && (
                        <button
                          className="btn chica peligro"
                          disabled={procesando === c.id}
                          onClick={() => cambiaEstado(c, "CANCELADA")}
                        >
                          Cancelar
                        </button>
                      )}
                      {(c.estado === "ATENDIDA" || c.estado === "CANCELADA") && (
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

      {modalNueva && (
        <Modal titulo="Nueva cita" onCerrar={() => setModalNueva(false)} className="modal-ancho">
          <FormularioCita
            onEnviar={creaCita}
            enviando={enviando}
            textoBoton="Agendar cita"
            mostrarTitular
            usuarios={usuarios}
          />
        </Modal>
      )}

      {detalle && (
        <Modal titulo={`Cita de ${detalle.nombreCompleto}`} onCerrar={() => setDetalle(null)}>
          <div className="detalle-cita">
            <p>
              <span>Servicio:</span> <strong>{etiquetaServicio(detalle.servicio)}</strong>
            </p>
            <p>
              <span>Fecha y hora:</span> <strong>{fechaHoraCita(detalle.fechaHora)}</strong>
            </p>
            <p>
              <span>Estado:</span> <strong>{etiquetaEstado(detalle.estado)}</strong>
            </p>
            <p>
              <span>Teléfono:</span> <strong>{detalle.telefono}</strong>
            </p>
            <p>
              <span>Cuenta:</span>{" "}
              <strong>{detalle.usuarioUsername ? detalle.usuarioUsername : "Cliente sin cuenta"}</strong>
            </p>
            <hr />
            {detalle.servicio === "FISIOTERAPIA" ? (
              <>
                <p>
                  <span>Zona afectada:</span> <strong>{detalle.zonaAfectada}</strong>
                </p>
                <p>
                  <span>Motivo de consulta o diagnóstico previo:</span>{" "}
                  <strong>{detalle.motivoConsulta}</strong>
                </p>
                <p>
                  <span>Nivel de dolor:</span> <strong>{detalle.nivelDolor}/10</strong>
                </p>
                <p>
                  <span>Cirugías o lesiones previas:</span> <strong>{detalle.cirugiasLesiones}</strong>
                </p>
              </>
            ) : (
              <>
                <p>
                  <span>Zona a trabajar:</span> <strong>{detalle.zonaTrabajar}</strong>
                </p>
                <p>
                  <span>Objetivo:</span> <strong>{etiquetaObjetivo(detalle.objetivo)}</strong>
                </p>
                <p>
                  <span>Condiciones médicas o contraindicaciones:</span>{" "}
                  <strong>{detalle.condicionesMedicas}</strong>
                </p>
              </>
            )}
            <p>
              <span>Observaciones:</span> <strong>{detalle.observaciones || "—"}</strong>
            </p>
          </div>
        </Modal>
      )}
    </>
  );
}
