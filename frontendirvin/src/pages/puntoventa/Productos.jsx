import {
    Edit3,
    Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import BackButton from "../../components/BackButton";
import {

    obtenerProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
} from "../../service/productoService";

const formularioInicial = {
    nombre: "",
    precio: "",
    descripcion: "",
};

function Productos() {
    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [formulario, setFormulario] = useState(formularioInicial);
    const [editandoId, setEditandoId] = useState(null);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    useEffect(() => {
        cargarProductos();
    }, []);

    const cargarProductos = async () => {
        try {
            const datos = await obtenerProductos();
            setProductos(datos);
            setError("");
        } catch (error) {
            console.error(error);
            setError("No se pudieron cargar los productos.");
        }
    };

    const productosFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();
        return productos.filter((producto) => {
            const nombre = producto.nombre.toLowerCase();
            const descripcion = (producto.descripcion || "").toLowerCase();
            return nombre.includes(texto) || descripcion.includes(texto);
        });
    }, [productos, busqueda]);

    const manejarCambio = (event) => {
        const { name, value } = event.target;
        setFormulario({
            ...formulario,
            [name]: value,
        });
    };

    const guardar = async (event) => {
        event.preventDefault();

        try {
            const datos = {
                nombre: formulario.nombre,
                precio: Number(formulario.precio),
                descripcion: formulario.descripcion,
            };

            if (editandoId) {
                await actualizarProducto(editandoId, datos);
                setMensaje("Producto actualizado correctamente.");
            } else {
                await crearProducto(datos);
                setMensaje("Producto registrado correctamente.");
            }

            cerrarFormulario(false);
            await cargarProductos();
        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                "No se pudo guardar el producto."
            );
        }
    };

    const editar = (producto) => {
        setFormulario({
            nombre: producto.nombre,
            precio: producto.precio,
            descripcion: producto.descripcion || "",
        });

        setEditandoId(producto.id);
        setMostrarFormulario(true);
        setError("");
        setMensaje("");
    };

    const eliminar = async (producto) => {
        const confirmar = window.confirm(
            `¿Deseas dar de baja el producto ${producto.nombre}?`
        );

        if (!confirmar) {
            return;
        }

        try {
            await eliminarProducto(producto.id);
            setMensaje("Producto dado de baja correctamente.");
            setError("");
            await cargarProductos();
        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                "No se pudo dar de baja el producto."
            );
        }
    };

    const cerrarFormulario = (limpiarMensajes = true) => {
        setFormulario(formularioInicial);
        setEditandoId(null);
        setMostrarFormulario(false);

        if (limpiarMensajes) {
            setError("");
            setMensaje("");
        }
    };

    const formatearPrecio = (precio) => {
        return Number(precio).toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN",
        });
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <BackButton
                        to="/punto-venta"
                        label="Volver al punto de venta"
                    />

                    <h1>Productos</h1>
                    <p>Catálogo disponible para las ventas.</p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => {
                        cerrarFormulario();
                        setMostrarFormulario(true);
                    }}
                >
                    Nuevo producto
                </button>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {mensaje && <div className="alert-success">{mensaje}</div>}

            {mostrarFormulario && (
                <form className="card formulario" onSubmit={guardar}>
                    <h2>
                        {editandoId ? "Editar producto" : "Nuevo producto"}
                    </h2>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>
                                Nombre del producto
                                <span className="required">*</span>
                            </label>

                            <input
                                name="nombre"
                                value={formulario.nombre}
                                onChange={manejarCambio}
                                placeholder="Ej. Agua 600 ml"
                                maxLength="100"
                                required
                            />

                            <span className="input-help">
                                Nombre que aparecerá en el punto de venta y en el ticket.
                            </span>
                        </div>

                        <div className="form-group">
                            <label>
                                Precio
                                <span className="required">*</span>
                            </label>

                            <div className="input-prefix">
                                <span>$</span>
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    name="precio"
                                    value={formulario.precio}
                                    onChange={manejarCambio}
                                    placeholder="35.00"
                                    required
                                />
                            </div>

                            <span className="input-help">
                                Precio actual de venta.
                            </span>
                        </div>

                        <div className="form-group form-full">
                            <label>Descripción</label>
                            <textarea
                                name="descripcion"
                                value={formulario.descripcion}
                                onChange={manejarCambio}
                                placeholder="Ej. Bebida hidratante 600 ml."
                                maxLength="255"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => cerrarFormulario()}
                        >
                            Cancelar
                        </button>

                        <button type="submit" className="btn-primary">
                            Guardar
                        </button>
                    </div>
                </form>
            )}

            <div className="toolbar">
                <input
                    className="search-input"
                    placeholder="Buscar producto..."
                    value={busqueda}
                    onChange={(event) => setBusqueda(event.target.value)}
                />
            </div>

            <div className="card">
                {productosFiltrados.length === 0 ? (
                    <div className="empty-state">
                        No hay productos registrados.
                    </div>
                ) : (
                    <table className="tabla">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Precio</th>
                                <th>Descripción</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productosFiltrados.map((producto) => (
                                <tr key={producto.id}>
                                    <td>{producto.nombre}</td>
                                    <td>{formatearPrecio(producto.precio)}</td>
                                    <td>{producto.descripcion || "-"}</td>
                                    <td>
                                    <div className="table-actions">

                                        <button
                                            type="button"
                                            className="icon-action"
                                            title="Editar producto"
                                            onClick={() =>
                                                editar(producto)
                                            }
                                        >
                                            <Edit3 size={17} />
                                        </button>

                                        <button
                                            type="button"
                                            className="icon-action danger"
                                            title="Dar de baja"
                                            onClick={() =>
                                                eliminar(producto)
                                            }
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                    </div>

                                </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Productos;