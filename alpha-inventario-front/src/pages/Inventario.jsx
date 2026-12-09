import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { dinero } from "../formato.js";
import { exportaTablaPdf } from "../exportarPdf.js";
import Modal from "../components/Modal.jsx";
import { useToast } from "../components/toast.jsx";

/**
 * Panel de inventario general dividido por categorías (tabla `categorias` de la base).
 * Primero se muestra la lista de categorías; al hacer clic en una se abre la lista de
 * sus productos. El gerente puede crear nuevas categorías desde esta pantalla. Las
 * categorías con `esDeVenta = false` (Gym, Padel, Barre, Indor…) son de control. El precio es opcional en cualquier categoría. Con `soloLectura` (rol RECEPCIONISTA) se ve igual
 * pero sin acciones de modificación.
 */
export default function Inventario({ soloLectura = false }) {
  const [productos, setProductos] = useState(null); // null = cargando
  const [categorias, setCategorias] = useState(null); // null = cargando; lista de la tabla categorias
  const [vista, setVista] = useState(null); // null = tarjetas | id de categoría
  const [busqueda, setBusqueda] = useState("");
  const [alertas, setAlertas] = useState([]);
  const [productoEnEdicion, setProductoEnEdicion] = useState(null); // null | "nuevo" | producto
  const [precioEnEdicion, setPrecioEnEdicion] = useState(null);
  const precioProducto = precioEnEdicion ?? (productoEnEdicion?.precioVenta || "");
  const requiereMinimo = Number(precioProducto) > 0;
  function abreProducto(producto) {
    setPrecioEnEdicion(null);
    setProductoEnEdicion(producto);
  }
  const [movimiento, setMovimiento] = useState(null); // { producto, tipo: "ENTRADA" | "SALIDA" }
  const [motivoSalida, setMotivoSalida] = useState(""); // motivo elegido en el form de salida ("" = sin elegir)
  const [productoAEliminar, setProductoAEliminar] = useState(null); // producto pendiente de eliminar
  const [verInactivos, setVerInactivos] = useState(false); // true = muestra los productos desactivados (status 0)
  const [modalNuevaCategoria, setModalNuevaCategoria] = useState(false); // modal de creación de categoría
  const [categoriaEnEdicion, setCategoriaEnEdicion] = useState(null); // categoría pendiente de editar
  const [categoriaAEliminar, setCategoriaAEliminar] = useState(null); // categoría pendiente de eliminar
  const { muestraToast } = useToast();

  const cargaProductos = useCallback(async () => {
    // El endpoint de inactivos lista los productos con baja lógica (status 0); solo aplican a venta.
    try {
      setProductos(await api(verInactivos ? "/api/productos/inactivos" : "/api/productos"));
    } catch (err) {
      muestraToast(err.message, "error");
      setProductos([]);
    }
  }, [muestraToast, verInactivos]);

  const cargaCategorias = useCallback(async () => {
    try {
      setCategorias(await api("/api/categorias"));
    } catch (err) {
      muestraToast(err.message, "error");
      setCategorias([]);
    }
  }, [muestraToast]);

  const cargaAlertas = useCallback(() => {
    api("/api/inventario/alertas")
      .then(setAlertas)
      .catch(() => {});
  }, []);

  useEffect(() => {
    cargaProductos();
    cargaCategorias();
    cargaAlertas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoriaActual = categorias?.find((c) => c.id === vista) ?? null;
  // En "Productos de venta" la columna categoría del producto es una subcategoría libre
  // (las antiguas Agua, Hidratantes…); en el resto, la categoría ya es la tarjeta.
  const esVenta = categoriaActual?.esDeVenta ?? false;
  const seDesactivaProducto = esVenta || productoAEliminar?.precioVenta > 0;

  /** Productos de la categoría en pantalla, filtrados por búsqueda. */
  function productosDeLaVista() {
    if (!productos) return null;
    let lista = productos.filter((p) => p.categoriaId === vista);
    const texto = busqueda.trim().toLowerCase();
    if (texto) lista = lista.filter((p) => p.nombre.toLowerCase().includes(texto));
    return lista;
  }

  /** Número de productos por categoría, para mostrarlo en cada tarjeta. */
  function conteoPorCategoria(id) {
    if (!productos) return null;
    return productos.filter((p) => p.categoriaId === id).length;
  }

  function abreVista(id) {
    setVista(id);
    setBusqueda("");
    setVerInactivos(false); // cada categoría se abre con sus productos activos (status 1)
  }

  async function guardaProducto(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    // En categorías de venta la "subcategoría" es un texto libre heredado (Agua, Hidratantes…);
    // se guarda en la columna categoria_id -> null y subcategoria solo como referencia visual.
    // Simplificación: la categoría real (FK) es la tarjeta de origen en todos los casos.
    const cuerpo = {
      nombre: f.get("nombre"),
      // Al editar se puede mover el producto a otra categoría del mismo tipo (campo "categoriaId").
      categoriaId: Number(f.get("categoriaId")) || vista,
      cantidad: Number(f.get("cantidad") || 0),
      costoUnitario: esVenta ? Number(f.get("costoUnitario")) : 0,
      precioVenta: f.get("precioVenta") === "" ? null : Number(f.get("precioVenta")),
      stockMinimo: Number(f.get("stockMinimo") || 0),
    };
    try {
      if (productoEnEdicion === "nuevo") {
        await api("/api/productos", { method: "POST", body: cuerpo });
        muestraToast("Producto creado.", "ok");
      } else {
        // La existencia no se edita: solo cambia con entradas y salidas (RF-03).
        // Se envía solo lo que ProductoUpdateRequest acepta.
        await api(`/api/productos/${productoEnEdicion.id}`, {
          method: "PUT",
          body: {
            nombre: cuerpo.nombre,
            categoriaId: cuerpo.categoriaId,
            costoUnitario: cuerpo.costoUnitario,
            precioVenta: cuerpo.precioVenta,
            stockMinimo: cuerpo.stockMinimo,
          },
        });
        muestraToast("Producto actualizado.", "ok");
      }
      setProductoEnEdicion(null);
      await cargaProductos();
      cargaAlertas();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  /** Guarda los cambios (nombre y descripción) de una categoría. */
  async function guardaCategoria(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const nombre = (f.get("nombre") || "").trim();
    if (!nombre) return;
    try {
      await api(`/api/categorias/${categoriaEnEdicion.id}`, {
        method: "PUT",
        body: { nombre, descripcion: (f.get("descripcion") || "").trim() || null },
      });
      muestraToast("Categoría actualizada.", "ok");
      setCategoriaEnEdicion(null);
      await cargaCategorias();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  /** Elimina una categoría (el back la rechaza si todavía tiene productos). */
  async function eliminaCategoria(e) {
    e.preventDefault();
    try {
      await api(`/api/categorias/${categoriaAEliminar.id}`, { method: "DELETE" });
      muestraToast(`Categoría "${categoriaAEliminar.nombre}" eliminada.`, "ok");
      setCategoriaAEliminar(null);
      await cargaCategorias();
    } catch (err) {
      muestraToast(err.message, "error");
      setCategoriaAEliminar(null);
    }
  }

  /** Elimina el producto tras confirmar: en venta es baja lógica (status 0) y en categorías
   *  de control es borrado físico (el back lo rechaza si ya tiene movimientos en la bitácora). */
  async function eliminaProducto(e) {
    e.preventDefault();
    try {
      await api(`/api/productos/${productoAEliminar.id}`, { method: "DELETE" });
      muestraToast(seDesactivaProducto ? "Producto desactivado." : "Producto eliminado.", "ok");
      setProductoAEliminar(null);
      setVerInactivos(false);
      await cargaProductos();
      cargaAlertas();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  /** Reactiva un producto desactivado (status 0 → 1). Solo para productos de venta. */
  async function reactivaProducto(p) {
    try {
      await api(`/api/productos/${p.id}/activar`, { method: "PUT", body: {} });
      muestraToast(`Producto "${p.nombre}" reactivado (status 1).`, "ok");
      await cargaProductos();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  /** Crea una categoría nueva (aparecerá en la lista) con sus datos básicos. */
  async function creaCategoria(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const nombre = (f.get("nombre") || "").trim();
    if (!nombre) return;
    const cuerpo = {
      nombre,
      esDeVenta: f.get("esDeVenta") === "on",
      descripcion: (f.get("descripcion") || "").trim() || null,
    };
    try {
      const creada = await api("/api/categorias", { method: "POST", body: cuerpo });
      muestraToast(`Categoría "${creada.nombre}" creada.`, "ok");
      setModalNuevaCategoria(false);
      await cargaCategorias();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  async function registraMovimiento(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const esSalida = movimiento.tipo === "SALIDA";
    let motivo = null;
    if (!esVenta) {
      // Categorías de control (Gym, Padel, Barre, Indor): la entrada solo lleva cantidad;
      // la salida lleva cantidad y motivo (Daño u Otros, con comentario de "Otros").
      motivo = esSalida ? (f.get("motivo") === "DANO" ? "Daño" : (f.get("motivoOtro") || "").trim() || "Otros") : null;
    } else if (esSalida) {
      motivo =
        f.get("motivo") === "DANO"
          ? "Daño"
          : f.get("motivo") === "CADUCIDAD"
            ? "Caducidad"
            : f.get("motivo") === "VENTAS"
              ? "Ventas"
              : (f.get("motivoOtro") || "").trim();
    } else {
      motivo = (f.get("motivo") || "").trim() || null;
    }
    try {
      await api("/api/movimientos", {
        method: "POST",
        body: {
          productoId: movimiento.producto.id,
          // Las salidas manuales se registran en la bitácora como MERMA con su motivo.
          tipo: esSalida ? "MERMA" : "ENTRADA",
          cantidad: Number(f.get("cantidad")),
          motivo,
        },
      });
      muestraToast(esSalida ? "Salida registrada." : "Entrada registrada.", "ok");
      setMovimiento(null);
      setMotivoSalida("");
      await cargaProductos();
      cargaAlertas();
    } catch (err) {
      muestraToast(err.message, "error");
    }
  }

  /* --------------------------- Vista: categorías ---------------------------- */
  if (vista === null) {
    return (
      <>
        <div className="pagina-cabecera">
          <div>
            <h1>Inventario</h1>
            <p className="apagado">
              {soloLectura
                ? "Elige una categoría para consultar su inventario. Vista de solo consulta."
                : "Elige una categoría para administrar su inventario."}
            </p>
          </div>
          {!soloLectura && (
            <div className="acciones-cabecera">
              <button className="btn primario" onClick={() => setModalNuevaCategoria(true)}>
                + Nueva categoría
              </button>
            </div>
          )}
        </div>

        {alertas.length > 0 && (
          <div className="panel-alertas">
            <strong>⚠ Alertas de stock:</strong>{" "}
            {alertas.map((a) => (
              <span key={a.productoId} className={`badge ${a.nivel === "AGOTADO" ? "agotado" : "bajo"}`}>
                {a.nombre} ({a.cantidad})
              </span>
            ))}
          </div>
        )}

        {categorias === null ? (
          <p className="apagado">Cargando categorías…</p>
        ) : categorias.length === 0 ? (
          <p className="apagado">
            No hay categorías todavía. {!soloLectura && "Crea la primera con «+ Nueva categoría»."}
          </p>
        ) : (
          <ul className="lista-categorias-menu">
            {categorias.map((c) => {
              const conteo = conteoPorCategoria(c.id);
              return (
                <li key={c.id} className="categoria-fila">
                  <button type="button" className="btn categoria-menu-btn" onClick={() => abreVista(c.id)}>
                    <strong>{c.nombre}</strong>
                    <span className="apagado">{c.descripcion || (c.esDeVenta ? "Productos de venta" : "Categoría de control")}</span>
                    <span className="badge ok">
                      {conteo === null ? "…" : `${conteo} producto${conteo === 1 ? "" : "s"}`}
                    </span>
                  </button>
                  {!soloLectura && (
                    <div className="categoria-acciones">
                      <button className="btn chica" onClick={() => setCategoriaEnEdicion(c)}>
                        Editar
                      </button>
                      <button className="btn chica peligro" onClick={() => setCategoriaAEliminar(c)}>
                        Eliminar
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {modalNuevaCategoria && (
          <Modal titulo="Nueva categoría" onCerrar={() => setModalNuevaCategoria(false)}>
            <form className="formulario" onSubmit={creaCategoria}>
              <label className="campo">
                <span>Nombre *</span>
                <input name="nombre" required maxLength={60} autoFocus placeholder="Ej. Gym, Padel, Barre…" />
              </label>
              <label className="campo">
                <span>Descripción (opcional)</span>
                <input name="descripcion" maxLength={120} placeholder="Texto que se muestra junto a la categoría" />
              </label>
              <label className="campo linea">
                <input type="checkbox" name="esDeVenta" />
                <span>Es categoría de venta (captura costo, precio de venta y stock mínimo)</span>
              </label>
              <div className="acciones-formulario">
                <button type="button" className="btn fantasma" onClick={() => setModalNuevaCategoria(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn primario">
                  Crear categoría
                </button>
              </div>
            </form>
          </Modal>
        )}

        {categoriaEnEdicion && (
          <Modal titulo={`Editar categoría: ${categoriaEnEdicion.nombre}`} onCerrar={() => setCategoriaEnEdicion(null)}>
            <form className="formulario" onSubmit={guardaCategoria}>
              <label className="campo">
                <span>Nombre *</span>
                <input name="nombre" required maxLength={60} autoFocus defaultValue={categoriaEnEdicion.nombre} />
              </label>
              <label className="campo">
                <span>Descripción (opcional)</span>
                <input name="descripcion" maxLength={120} defaultValue={categoriaEnEdicion.descripcion ?? ""} />
              </label>
              <div className="acciones-formulario">
                <button type="button" className="btn fantasma" onClick={() => setCategoriaEnEdicion(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn primario">
                  Guardar cambios
                </button>
              </div>
            </form>
          </Modal>
        )}

        {categoriaAEliminar && (
          <Modal titulo={`Eliminar categoría: ${categoriaAEliminar.nombre}`} onCerrar={() => setCategoriaAEliminar(null)}>
            <p>
              ¿Estás seguro de que deseas eliminar la categoría <strong>{categoriaAEliminar.nombre}</strong>?
            </p>
            <form className="formulario" onSubmit={eliminaCategoria}>
              <div className="acciones-formulario">
                <button type="button" className="btn fantasma" onClick={() => setCategoriaAEliminar(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn peligro">
                  Eliminar categoría
                </button>
              </div>
            </form>
          </Modal>
        )}
      </>
    );
  }

  /* ------------------------- Vista: lista por categoría ------------------------ */
  const lista = productosDeLaVista();

  /** Exporta a PDF lo que se ve en la tabla (toda la categoría o el resultado de la búsqueda). */
  function exportaProductosPdf() {
    const columnas = [
      { titulo: "Nombre", ancho: 171 },
      { titulo: "Existencia", ancho: 62, alinear: "der" },
      ...(esVenta
        ? [
            { titulo: "Costo", ancho: 78, alinear: "der" },
            { titulo: "Mínimo", ancho: 46, alinear: "der" },
          ]
        : []),
      { titulo: "Precio venta", ancho: 78, alinear: "der" },
      { titulo: "Estado", ancho: 70 },
    ];
    const filas = lista.map((p) => [
      p.nombre,
      String(p.cantidad),
      ...(esVenta ? [dinero(p.costoUnitario), String(p.stockMinimo)] : []),
      p.precioVenta > 0 ? dinero(p.precioVenta) : "Sin precio",
      p.estadoStock,
    ]);
    const textoBusqueda = busqueda.trim();
    const subtitulo = [
      `Inventario · ${new Date().toLocaleDateString("es-MX")}`,
      textoBusqueda ? `Filtro de búsqueda: “${textoBusqueda}”` : null,
    ].filter(Boolean);
    const archivoSeguro = (categoriaActual?.nombre ?? "inventario")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    exportaTablaPdf({
      titulo: categoriaActual?.nombre ?? "Productos",
      subtitulo,
      columnas,
      filas,
      nombreArchivo: `productos-${archivoSeguro || "inventario"}.pdf`,
    });
  }

  return (
    <>
      <div className="pagina-cabecera">
        <div>
          <button className="btn fantasma volver" onClick={() => setVista(null)}>
            Todas las categorías
          </button>
          <h1>{categoriaActual?.nombre}</h1>
          <p className="apagado">
            {soloLectura
              ? `${categoriaActual?.descripcion ?? ""} Vista de solo consulta.`
              : categoriaActual?.descripcion ?? ""}
          </p>
        </div>
        <div className="acciones-cabecera">
          <button
            className="btn"
            onClick={exportaProductosPdf}
            disabled={!lista || lista.length === 0}
            title="Descarga la lista mostrada (todo o el filtro de búsqueda) en PDF"
          >
            Exportar PDF
          </button>
          <button className="btn" onClick={() => setVerInactivos(!verInactivos)}>
            {verInactivos ? "Ver activos" : "Ver inactivos"}
          </button>
          {!soloLectura && !verInactivos && (
            <button
              className="btn primario"
              onClick={() => abreProducto("nuevo")}
            >
              + Nuevo producto
            </button>
          )}
        </div>
      </div>

      <form className="barra-busqueda" onSubmit={(e) => e.preventDefault()}>
        <input
          placeholder="Buscar por nombre…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {busqueda && (
          <button type="button" className="btn fantasma" onClick={() => setBusqueda("")}>
            Limpiar
          </button>
        )}
      </form>

      {alertas.length > 0 && (
        <div className="panel-alertas">
          <strong>⚠ Alertas de stock:</strong>{" "}
          {alertas.map((a) => (
            <span key={a.productoId} className={`badge ${a.nivel === "AGOTADO" ? "agotado" : "bajo"}`}>
              {a.nombre} ({a.cantidad})
            </span>
          ))}
        </div>
      )}

      {lista === null ? (
        <p className="apagado">Cargando productos…</p>
      ) : lista.length === 0 ? (
        <p className="apagado">
          {busqueda
            ? "No hay productos que coincidan con la búsqueda."
            : verInactivos
              ? "No hay productos desactivados en esta categoría."
              : "Todavía no hay productos en esta categoría."}
        </p>
      ) : verInactivos ? (
        /** Vista de productos desactivados (status 0): solo lectura + botón de reactivar. */
        <div className="tabla-contenedor tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th className="num">Existencia</th>
                <th className="num">Precio venta</th>
                <th>Estado</th>
                {!soloLectura && <th aria-label="Acciones"></th>}
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td className="num">{p.cantidad}</td>
                  <td className="num">{dinero(p.precioVenta)}</td>
                  <td>
                    <span className="badge agotado">INACTIVO</span>
                  </td>
                  {!soloLectura && (
                    <td className="acciones">
                      <button className="btn chica entrada" onClick={() => reactivaProducto(p)}>
                        Reactivar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tabla-contenedor tabla-scroll">
          <table className="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th className="num">Existencia</th>
                {esVenta && <th className="num">Costo</th>}
                <th className="num">Precio de venta</th>
                {esVenta && <th className="num">Mínimo</th>}
                <th>Estado</th>
                {!soloLectura && <th aria-label="Acciones"></th>}
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td className="num">{p.cantidad}</td>
                  {esVenta && <td className="num">{dinero(p.costoUnitario)}</td>}
                  <td className="num">{p.precioVenta > 0 ? dinero(p.precioVenta) : "Sin precio"}</td>
                  {esVenta && <td className="num">{p.stockMinimo}</td>}
                  <td>
                    <span className={`badge ${p.estadoStock === "OK" ? "ok" : p.estadoStock.toLowerCase()}`}>
                      {p.estadoStock}
                    </span>
                  </td>
                  {!soloLectura && (
                    <td className="acciones">
                      <button className="btn chica entrada" onClick={() => setMovimiento({ producto: p, tipo: "ENTRADA" })}>
                        Entrada
                      </button>
                      <button className="btn chica salida" onClick={() => setMovimiento({ producto: p, tipo: "SALIDA" })}>
                        Salida
                      </button>
                      <button
                        className="btn chica"
                        onClick={() => abreProducto(p)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn chica peligro"
                        onClick={() => setProductoAEliminar(p)}
                      >
                        Eliminar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {productoEnEdicion && (
        <Modal
          titulo={productoEnEdicion === "nuevo" ? `Nuevo producto · ${categoriaActual?.nombre}` : `Editar: ${productoEnEdicion.nombre}`}
          onCerrar={() => setProductoEnEdicion(null)}
        >
          <form className="formulario" onSubmit={guardaProducto}>
            <label className="campo">
              <span>Nombre *</span>
              <input name="nombre" required maxLength={120} defaultValue={productoEnEdicion === "nuevo" ? "" : productoEnEdicion.nombre} />
            </label>
            {productoEnEdicion === "nuevo" ? (
              <input type="hidden" name="categoriaId" value={vista} />
            ) : (
              <label className="campo">
                <span>Categoría *</span>
                <select name="categoriaId" required defaultValue={vista}>
                  {(categorias ?? [])
                    .filter((c) => c.esDeVenta === esVenta)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                </select>
              </label>
            )}
            {esVenta ? (
              <div className="campos-fila">
                {productoEnEdicion === "nuevo" ? (
                  <label className="campo">
                    <span>Cantidad inicial *</span>
                    <input name="cantidad" type="number" min={0} defaultValue={0} required />
                  </label>
                ) : (
                  <p className="apagado nota">
                    La existencia se modifica con entradas o salidas, no editándola.
                  </p>
                )}
              </div>
            ) : productoEnEdicion === "nuevo" ? (
              <label className="campo">
                <span>Cantidad a agregar *</span>
                <input name="cantidad" type="number" min={0} defaultValue={0} required />
              </label>
            ) : (
              <p className="apagado nota">
                La existencia se modifica con entradas o salidas, no editándola.
              </p>
            )}
            {esVenta && (
              <div className="campos-fila">
                <label className="campo">
                  <span>Costo unitario *</span>
                  <input
                    name="costoUnitario"
                    type="number"
                    step="0.01"
                    min={0}
                    required
                    defaultValue={productoEnEdicion === "nuevo" ? "" : productoEnEdicion.costoUnitario}
                  />
                </label>

              </div>
            )}
            <label className="campo">
              <span>Precio de venta (opcional)</span>
              <input
                name="precioVenta"
                type="number"
                step="0.01"
                min={0}
                value={precioProducto}
                onChange={(e) => setPrecioEnEdicion(e.target.value)}
              />
              <small className="apagado">Déjalo vacío si el artículo es de control y no se vende.</small>
            </label>
            {(esVenta || requiereMinimo) && (
              <label className="campo">
                <span>Stock mínimo *</span>
                <input
                  name="stockMinimo"
                  type="number"
                  min={requiereMinimo ? 1 : 0}
                  step={1}
                  required
                  defaultValue={productoEnEdicion === "nuevo" ? (esVenta ? 0 : "") : productoEnEdicion.stockMinimo}
                />
              </label>
            )}
            <div className="acciones-formulario">
              <button type="button" className="btn fantasma" onClick={() => setProductoEnEdicion(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn primario">
                Guardar
              </button>
            </div>
          </form>
        </Modal>
      )}

      {productoAEliminar && (
        <Modal titulo={seDesactivaProducto ? "Desactivar producto" : "Eliminar producto"} onCerrar={() => setProductoAEliminar(null)}>
          <form className="formulario" onSubmit={eliminaProducto}>
            {seDesactivaProducto ? (
              <p>
                El producto <strong>{productoAEliminar.nombre}</strong> no se elimina: quedará
                desactivado (status 0) y podrás reactivarlo desde «Ver inactivos».
              </p>
            ) : (
              <p>
                ¿Estás seguro de que deseas eliminar el producto <strong>{productoAEliminar.nombre}</strong>?
                Se retirará del inventario permanentemente.
              </p>
            )}
            <div className="acciones-formulario">
              <button type="button" className="btn fantasma" onClick={() => setProductoAEliminar(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn peligro">
                {seDesactivaProducto ? "Desactivar" : "Eliminar"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {movimiento && (
        <Modal
          titulo={`${movimiento.tipo === "ENTRADA" ? "Entrada" : "Salida"} de stock: ${movimiento.producto.nombre}`}
          onCerrar={() => {
            setMovimiento(null);
            setMotivoSalida("");
          }}
        >
          {esVenta && (
            <p className="apagado">
              Existencia actual: <strong>{movimiento.producto.cantidad}</strong>
            </p>
          )}
          <form className="formulario" onSubmit={registraMovimiento}>
            <label className="campo">
              <span>Cantidad *</span>
              <input
                name="cantidad"
                type="number"
                min={1}
                max={movimiento.tipo === "SALIDA" ? movimiento.producto.cantidad : undefined}
                required
                defaultValue={1}
              />
            </label>
            {movimiento.tipo === "ENTRADA" ? (
              esVenta && (
              <label className="campo">
                <span>Comentario</span>
                <input name="motivo" maxLength={200} placeholder="Opcional: proveedor, corrección al alza…" />
              </label>
              )
            ) : (
              <>
                <label className="campo">
                  <span>Motivo de la salida *</span>
                  <select name="motivo" required value={motivoSalida} onChange={(e) => setMotivoSalida(e.target.value)}>
                    <option value="" disabled>
                      Selecciona el motivo…
                    </option>
                    <option value="DANO">Daño</option>
                    {esVenta && <option value="CADUCIDAD">Caducidad</option>}
                    {esVenta && <option value="VENTAS">Ventas</option>}
                    <option value="OTRO">{esVenta ? "Otro" : "Otros"}</option>
                  </select>
                </label>
                {motivoSalida === "OTRO" && (
                  <label className="campo">
                    <span>Especifica el motivo *</span>
                    <input name="motivoOtro" required maxLength={200} placeholder="Describe el porqué de la salida" />
                  </label>
                )}
              </>
            )}
            <div className="acciones-formulario">
              <button
                type="button"
                className="btn fantasma"
                onClick={() => {
                  setMovimiento(null);
                  setMotivoSalida("");
                }}
              >
                Cancelar
              </button>
              <button type="submit" className="btn primario">
                {movimiento.tipo === "ENTRADA" ? "Registrar entrada" : "Registrar salida"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
