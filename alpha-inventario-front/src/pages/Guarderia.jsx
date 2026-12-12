import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/toast.jsx";

/**
 * Módulo de guardería (aparte del inventario): form para registrar el ingreso de un menor
 * y lista de menores registrados; en cada registro dentro de guardería está el botón de
 * "Confirmar egreso", que cambia el estado a EGRESADO y consigna la hora del egreso.
 * Lo operan tanto el Gerente como la Recepcionista.
 */

/** Valor "yyyy-MM-ddTHH:mm" para el input datetime-local (por defecto, ahora). */
function ahoraLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function fechaHora(valor) {
  if (!valor) return "—";
  const d = new Date(valor);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function Guarderia() {
  const [registros, setRegistros] = useState(null); // null = cargando
  const [porEgresar, setPorEgresar] = useState(null); // registro pendiente de confirmar egreso
  const [verEgresados, setVerEgresados] = useState(false); // false = en guardería (del día) | true = egresados
  const [busqueda, setBusqueda] = useState(""); // filtro de texto sobre menor y personas autorizadas
  const { muestraToast } = useToast();

  const cargaRegistros = useCallback(async () => {
    try {
      setRegistros(await api("/api/guarderia"));
    } catch (err) {
      muestraToast(err.message, "error");
      setRegistros([]);
    }
  }, [muestraToast]);

  useEffect(() => {
    cargaRegistros();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Alta de un menor: se registra con su fecha y hora de ingreso y las personas de entrega/recoger. */
  async function registraIngreso(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const cuerpo = {
      fechaHoraIngreso: (f.get("fechaHoraIngreso") || "").trim() || ahoraLocal(),
      nombreMenor: (f.get("nombreMenor") || "").trim(),
      nombreEntrega: (f.get("nombreEntrega") || "").trim(),
      nombreRecoge: (f.get("nombreRecoge") || "").trim(),
    };
    try {
      await api("/api/guarderia", { method: "POST", body: cuerpo });
      muestraToast(`Ingreso de ${cuerpo.nombreMenor} registrado.`, "ok");
      e.target.reset();
      await cargaRegistros();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  /** Confirma el egreso del menor: el back cambia el estado y guarda la hora del egreso. */
  async function confirmaEgreso(e) {
    e.preventDefault();
    try {
      const actualizado = await api(`/api/guarderia/${porEgresar.id}/egreso`, { method: "PUT", body: {} });
      muestraToast(`Egreso de ${actualizado.nombreMenor} confirmado.`, "ok");
      setPorEgresar(null);
      await cargaRegistros();
    } catch (err) {
      muestraToast(err.message, "error");
      setPorEgresar(null);
    }
  }

  function confirmarEgreso(registro) {
    setPorEgresar(registro);
  }

  /** SL — Menores aún en guardería cuyo ingreso fue hoy (mismo día natural). */
  function menoresEnGuarderiaHoy() {
    const hoy = new Date();
    return registros.filter(
      (r) =>
        r.estado === "EN_GUARDERIA" &&
        (() => {
          const d = new Date(r.fechaHoraIngreso);
          return d.getFullYear() === hoy.getFullYear() && d.getMonth() === hoy.getMonth() && d.getDate() === hoy.getDate();
        })()
    );
  }

  /** Registros visibles según la vista activa (en guardería del día / egresados) + filtro de búsqueda. */
  function registrosVisibles() {
    if (!registros) return null;
    let lista = verEgresados ? registros.filter((r) => r.estado === "EGRESADO") : menoresEnGuarderiaHoy();
    const texto = busqueda.trim().toLowerCase();
    if (texto) {
      lista = lista.filter((r) =>
        [r.nombreMenor, r.nombreEntrega, r.nombreRecoge].some((c) => (c || "").toLowerCase().includes(texto))
      );
    }
    return lista;
  }

  return (
    <>
      <div className="pagina-cabecera">
        <div>
          <h1>Guardería</h1>
          <p className="apagado">
            Registra los ingresos de menores y confirma sus egresos.
          </p>
        </div>
      </div>

      <div className="dos-columnas">
        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <h2>{verEgresados ? "Menores egresados" : "Menores registrados hoy"}</h2>
            <button className="btn chica" onClick={() => setVerEgresados(!verEgresados)}>
              {verEgresados ? "Ver en guardería" : "Ver egresados"}
            </button>
          </div>

          <label className="campo buscador">
            <span>Buscar</span>
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={verEgresados ? "Nombre del menor, quien lo entregó o recogió…" : "Nombre del menor, quien lo entregó o recogerá…"}
            />
          </label>

          {registros === null ? (
            <p className="apagado">Cargando registros…</p>
          ) : registrosVisibles().length === 0 ? (
            <p className="apagado">
              {verEgresados
                ? "Sin menores egresados" + (busqueda.trim() ? " que coincidan con la búsqueda." : " por ahora.")
                : "Sin menores en guardería" + (busqueda.trim() ? " que coincidan con la búsqueda." : " ingresados el día de hoy (usa «Ver egresados» para ver el historial).")}
            </p>
          ) : (
            <div className="tabla-contenedor tabla-scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Menor</th>
                    <th>Entrega</th>
                    <th>Recogerá</th>
                    <th>Ingreso</th>
                    <th>Estado</th>
                    <th>Egreso</th>
                    <th aria-label="Acciones"></th>
                  </tr>
                </thead>
                <tbody>
                  {registrosVisibles().map((r) => (
                    <tr key={r.id}>
                      <td>{r.nombreMenor}</td>
                      <td>{r.nombreEntrega}</td>
                      <td>{r.nombreRecoge}</td>
                      <td>{fechaHora(r.fechaHoraIngreso)}</td>
                      <td>
                        <span className={`badge ${r.estado === "EN_GUARDERIA" ? "ok" : "agotado"}`}>
                          {r.estado === "EN_GUARDERIA" ? "EN GUARDERÍA" : "EGRESADO"}
                        </span>
                      </td>
                      <td>{fechaHora(r.fechaHoraEgreso)}</td>
                      <td className="acciones">
                        {r.estado === "EN_GUARDERIA" ? (
                          <button className="btn chica salida" onClick={() => confirmarEgreso(r)}>
                            Confirmar egreso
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

        <section className="tarjeta">
          <div className="tarjeta-cabecera">
            <h2>Registrar ingreso</h2>
          </div>
          <form className="formulario" onSubmit={registraIngreso}>
            <label className="campo">
              <span>Fecha y hora de ingreso *</span>
              <input name="fechaHoraIngreso" type="datetime-local" required defaultValue={ahoraLocal()} />
            </label>
            <label className="campo">
              <span>Nombre del menor *</span>
              <input name="nombreMenor" required maxLength={120} placeholder="Nombre completo del menor" />
            </label>
            <label className="campo">
              <span>Nombre de la persona que lo entrega *</span>
              <input name="nombreEntrega" required maxLength={120} placeholder="Quien lo entrega al ingresar" />
            </label>
            <label className="campo">
              <span>Nombre de la persona que lo recogerá *</span>
              <input name="nombreRecoge" required maxLength={120} placeholder="Quien lo recogerá al egreso" />
            </label>
            <div className="acciones-formulario">
              <button type="submit" className="btn primario ancho">
                Registrar ingreso
              </button>
            </div>
          </form>
        </section>
      </div>

      {porEgresar && (
        <Modal titulo={`Confirmar egreso: ${porEgresar.nombreMenor}`} onCerrar={() => setPorEgresar(null)}>
          <p>
            ¿Confirmas el egreso de <strong>{porEgresar.nombreMenor}</strong>?
            Se marcará como <strong>Egresado</strong> y se registrará la fecha y hora del egreso
            (entregado por la persona autorizada: <strong>{porEgresar.nombreRecoge}</strong>).
          </p>
          <form className="formulario" onSubmit={confirmaEgreso}>
            <div className="acciones-formulario">
              <button type="button" className="btn fantasma" onClick={() => setPorEgresar(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn salida">
                Confirmar egreso
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
