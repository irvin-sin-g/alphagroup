import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../components/toast.jsx";

export default function Reportes() {
  const { muestraToast } = useToast();
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [reporte, setReporte] = useState(null);

  const carga = useCallback(
    async (d = desde, h = hasta) => {
      try {
        setReporte(null);
        const params = new URLSearchParams();
        if (d) params.set("desde", d);
        if (h) params.set("hasta", h);
        const qs = params.toString();
        setReporte(await api(`/api/reportes/semanal${qs ? `?${qs}` : ""}`));
      } catch (e) {
        muestraToast(e.message, "error");
      }
    },
    [desde, hasta, muestraToast]
  );

  useEffect(() => {
    carga();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="pagina-cabecera">
        <div>
          <h1>Reporte semanal</h1>
          <p className="apagado">Salidas de inventario del periodo (por defecto, últimos 7 días).</p>
        </div>
        <form
          className="barra-busqueda"
          onSubmit={(e) => {
            e.preventDefault();
            carga();
          }}
        >
          <label className="campo-linea">
            Desde <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </label>
          <label className="campo-linea">
            Hasta <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
            </label>
          <button className="btn" type="submit">
            Generar
          </button>
        </form>
      </div>

      {reporte === null ? (
        <p className="apagado">Generando reporte…</p>
      ) : (
        <>
          <div className="tarjetas-resumen">
            <div className="tarjeta-resumen">
              <span>Periodo</span>
              <strong>
                {new Date(reporte.desde).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} –{" "}
                {new Date(reporte.hasta).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
              </strong>
            </div>
            <div className="tarjeta-resumen">
              <span>Unidades descontadas</span>
              <strong>{reporte.totalUnidadesDescontadas}</strong>
            </div>
            <div className="tarjeta-resumen">
              <span>Productos en alerta</span>
              <strong>{reporte.stockBajo.length}</strong>
            </div>
            <div className="tarjeta-resumen">
              <span>Generado</span>
              <strong>
                {new Date(reporte.generado).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" })}
              </strong>
            </div>
          </div>

          <section className="tarjeta">
            <h2>Salidas</h2>
            {(reporte.salidasPorMotivo ?? []).length === 0 ? (
              <p className="apagado">Sin movimientos en el periodo.</p>
            ) : (
              <div className="tabla-contenedor">
                <table className="tabla">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Motivo</th>
                      <th className="num">Salidas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(reporte.salidasPorMotivo ?? []).map((s, i) => (
                      <tr key={`${s.productoId}-${s.motivo ?? "sin-motivo"}-${i}`}>
                        <td>{s.producto}</td>
                        <td>{s.motivo || "—"}</td>
                        <td className="num">{s.unidades}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="tarjeta">
            <h2>Stock bajo / agotado</h2>
            {reporte.stockBajo.length === 0 ? (
              <p className="apagado">Todo el inventario está por encima del mínimo. 🎉</p>
            ) : (
              <ul className="lista-alertas">
                {reporte.stockBajo.map((a) => (
                  <li key={a.productoId}>
                    <span className={`badge ${a.nivel === "AGOTADO" ? "agotado" : "bajo"}`}>{a.nivel === "BAJO" && a.cantidad === a.stockMinimo ? "EN EL MÍNIMO" : a.nivel}</span>
                    <strong>{a.nombre}</strong>
                    <span className="apagado">
                      quedan {a.cantidad} (mínimo {a.stockMinimo})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
