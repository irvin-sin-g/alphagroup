import { urlComplementarios } from "../config/urls";
import { useAuth } from "../context/AuthContext";
import {
    Banknote,
    Calculator,
    ClipboardList,
    CreditCard,
    Minus,
    Package,
    Plus,
    Printer,
    Search,
    ShoppingCart,
    Trash2,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    obtenerProductos,
} from "../service/productoService";

import {
    registrarVenta,
} from "../service/ventaService";

function PuntoVenta() {

    const { tieneRol } = useAuth();

    const navigate =
        useNavigate();

    const [
        productos,
        setProductos,
    ] = useState([]);

    const [
        carrito,
        setCarrito,
    ] = useState([]);

    const [
        busqueda,
        setBusqueda,
    ] = useState("");

    const [
        metodoPago,
        setMetodoPago,
    ] = useState("EFECTIVO");

    const [
        montoRecibido,
        setMontoRecibido,
    ] = useState("");

    const [
        ventaRegistrada,
        setVentaRegistrada,
    ] = useState(null);

    const [
        procesando,
        setProcesando,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    useEffect(() => {

        const cargar = async () => {

            try {

                setProductos(
                    await obtenerProductos()
                );

            } catch {

                setError(
                    "No se pudieron cargar los productos."
                );
            }
        };

        cargar();

    }, []);

    const filtrados =
        useMemo(() => {

            const texto =
                busqueda
                    .toLowerCase()
                    .trim();

            return productos.filter(
                (producto) =>
                    producto.nombre
                        .toLowerCase()
                        .includes(texto)
                    || (
                        producto.descripcion
                        || ""
                    )
                        .toLowerCase()
                        .includes(texto)
            );

        }, [
            productos,
            busqueda,
        ]);

    const agregar = (
        producto
    ) => {

        if (producto.existencia <= 0) return;

        setVentaRegistrada(null);
        setMensaje("");
        setError("");

        setCarrito(
            (actual) => {

                const existe =
                    actual.find(
                        (item) =>
                            item.id
                            === producto.id
                    );

                if (existe) {

                    return actual.map(
                        (item) =>
                            item.id
                            === producto.id
                                ? {
                                    ...item,
                                    cantidad:
                                        Math.min(item.cantidad + 1, producto.existencia),
                                }
                                : item
                    );
                }

                return [
                    ...actual,
                    {
                        ...producto,
                        cantidad: 1,
                    },
                ];
            }
        );
    };

    const cantidad = (
        id,
        cambio
    ) => {

        setCarrito(
            (actual) =>
                actual
                    .map(
                        (item) =>
                            item.id === id
                                ? {
                                    ...item,
                                    cantidad:
                                        Math.min(item.cantidad + cambio, item.existencia),
                                }
                                : item
                    )
                    .filter(
                        (item) =>
                            item.cantidad > 0
                    )
        );
    };

    const quitar = (
        id
    ) => {

        setCarrito(
            (actual) =>
                actual.filter(
                    (item) =>
                        item.id !== id
                )
        );
    };

    const total =
        useMemo(
            () =>
                carrito.reduce(
                    (
                        suma,
                        item
                    ) =>
                        suma
                        + Number(
                            item.precio
                        )
                        * item.cantidad,
                    0
                ),
            [carrito]
        );

    const recibido =
        Number(
            montoRecibido
        ) || 0;

    const diferencia =
        recibido - total;

    const cambio =
        diferencia > 0
            ? diferencia
            : 0;

    const faltante =
        diferencia < 0
            ? Math.abs(
                diferencia
            )
            : 0;

    const pagoEfectivoValido =
        metodoPago !== "EFECTIVO"
        || (
            montoRecibido !== ""
            && recibido >= total
        );

    const dinero = (
        valor
    ) =>
        Number(
            valor || 0
        ).toLocaleString(
            "es-MX",
            {
                style: "currency",
                currency: "MXN",
            }
        );

    const usarPagoExacto = () => {

        setMontoRecibido(
            total.toFixed(2)
        );
    };

    const seleccionarBillete = (
        valor
    ) => {

        setMontoRecibido(
            String(valor)
        );
    };

    const limpiarVenta = () => {

        setCarrito([]);
        setMetodoPago(
            "EFECTIVO"
        );
        setMontoRecibido("");
        setBusqueda("");
    };

    const cambiarMetodoPago = (
        event
    ) => {

        const metodo =
            event.target.value;

        setMetodoPago(
            metodo
        );

        setMontoRecibido("");
        setError("");
    };

    const cobrar = async () => {

        if (
            carrito.length === 0
        ) {

            setError(
                "Agrega al menos un producto."
            );

            return;
        }

        if (
            metodoPago === "EFECTIVO"
            && montoRecibido === ""
        ) {

            setError(
                "Ingresa el monto recibido del cliente."
            );

            return;
        }

        if (
            metodoPago === "EFECTIVO"
            && recibido < total
        ) {

            setError(
                `El efectivo recibido es insuficiente. Faltan ${dinero(faltante)}.`
            );

            return;
        }

        try {

            setProcesando(true);
            setError("");
            setMensaje("");

            const venta =
                await registrarVenta({
                    metodoPago,
                    productos:
                        carrito.map(
                            (item) => ({
                                productoId:
                                    item.id,
                                cantidad:
                                    item.cantidad,
                                precioEsperado:
                                    item.precio,
                            })
                        ),
                });

            setVentaRegistrada(
                venta
            );

            if (
                metodoPago === "EFECTIVO"
            ) {

                setMensaje(
                    `Venta #${venta.id} registrada. Cambio a entregar: ${dinero(cambio)}`
                );

            } else {

                setMensaje(
                    `Venta #${venta.id} registrada correctamente.`
                );
            }

            setCarrito([]);
            setMontoRecibido("");
            setProductos(actual => actual.map(producto => ({
                ...producto,
                existencia: producto.existencia - (carrito.find(item => item.id === producto.id)?.cantidad || 0),
            })));

        } catch (err) {

            setError(
                err.response?.data?.mensaje || err.response?.data?.message || err.response?.data?.detail
                || "No se pudo registrar la venta."
            );
            if (err.response?.status === 409) {
                try {
                    setProductos(await obtenerProductos());
                    setCarrito([]);
                } catch {
                    // Keep the checkout error visible if the catalog cannot be refreshed.
                }
            }

        } finally {

            setProcesando(false);
        }
    };

    return (
        <div className="page">

            <div className="page-header">

                <div>

                    <span className="page-eyebrow">
                        PUNTO DE VENTA
                    </span>

                    <h1>
                        Nueva venta
                    </h1>

                    <p>
                        Selecciona productos,
                        cantidades y método de pago.
                    </p>

                </div>

                <div className="page-header-actions">

                    {tieneRol("ADMIN") && (
                        <a href={urlComplementarios("/inventario")} className="btn-secondary">
                            <Package size={17} />
                            Inventario
                        </a>
                    )}

                    <Link
                        to="/punto-venta/historial"
                        className="btn-secondary"
                    >
                        <ClipboardList
                            size={17}
                        />
                        Historial
                    </Link>

                </div>

            </div>

            {error && (

                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {mensaje && (

                <div className="alert alert-success sale-success">

                    <span>
                        {mensaje}
                    </span>

                    {ventaRegistrada && (

                        <button
                            type="button"
                            className="btn-small"
                            onClick={() =>
                                navigate(
                                    `/punto-venta/ventas/${ventaRegistrada.id}/ticket`
                                )
                            }
                        >
                            <Printer size={16} />
                            Imprimir ticket
                        </button>
                    )}

                </div>
            )}

            <div className="pos-grid">

                <section className="card">

                    <div className="section-heading">

                        <div>

                            <h2>
                                Productos
                            </h2>

                            <p>
                                Haz clic para
                                agregar al carrito.
                            </p>

                        </div>

                    </div>

                    <div className="search-box pos-search">

                        <Search size={18} />

                        <input
                            value={busqueda}
                            onChange={
                                (event) =>
                                    setBusqueda(
                                        event.target.value
                                    )
                            }
                            placeholder="Buscar producto..."
                        />

                    </div>

                    <div className="productos-grid">

                        {filtrados.map(
                            (producto) => (

                                <button
                                    key={
                                        producto.id
                                    }
                                    type="button"
                                    className="producto-card"
                                    disabled={producto.existencia <= 0}
                                    onClick={() =>
                                        agregar(
                                            producto
                                        )
                                    }
                                >

                                    <div className="producto-card-icon">
                                        <Package
                                            size={20}
                                        />
                                    </div>

                                    <strong>
                                        {
                                            producto.nombre
                                        }
                                    </strong>

                                    <span>
                                        {
                                            producto.descripcion
                                            || "Producto"
                                        }
                                    </span>

                                    <b>
                                        {dinero(
                                            producto.precio
                                        )}
                                    </b>

                                    <small>
                                        {producto.existencia > 0 ? `${producto.existencia} disponibles` : "Agotado"}
                                    </small>

                                </button>

                            )
                        )}

                    </div>

                    {filtrados.length === 0 && (

                        <div className="empty-state compact">
                            No se encontraron productos.
                        </div>
                    )}

                </section>

                <section className="card carrito-card">

                    <div className="section-heading">

                        <div>

                            <h2>
                                Venta actual
                            </h2>

                            <p>
                                {
                                    carrito.reduce(
                                        (
                                            suma,
                                            item
                                        ) =>
                                            suma
                                            + item.cantidad,
                                        0
                                    )
                                }{" "}
                                unidad(es)
                            </p>

                        </div>

                        <ShoppingCart
                            size={22}
                        />

                    </div>

                    {carrito.length === 0 ? (

                        <div className="empty-state compact">

                            <ShoppingCart
                                size={30}
                            />

                            <h3>
                                Carrito vacío
                            </h3>

                            <p>
                                Selecciona productos
                                para comenzar.
                            </p>

                        </div>

                    ) : (

                        <div className="carrito-lista">

                            {carrito.map(
                                (item) => (

                                    <div
                                        className="carrito-item"
                                        key={
                                            item.id
                                        }
                                    >

                                        <div className="carrito-item-main">

                                            <strong>
                                                {
                                                    item.nombre
                                                }
                                            </strong>

                                            <small>
                                                {dinero(
                                                    item.precio
                                                )}
                                                {" c/u"}
                                            </small>

                                        </div>

                                        <div className="cantidad-control">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    cantidad(
                                                        item.id,
                                                        -1
                                                    )
                                                }
                                            >
                                                <Minus
                                                    size={15}
                                                />
                                            </button>

                                            <span>
                                                {
                                                    item.cantidad
                                                }
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    cantidad(
                                                        item.id,
                                                        1
                                                    )
                                                }
                                            >
                                                <Plus
                                                    size={15}
                                                />
                                            </button>

                                        </div>

                                        <strong className="item-total">
                                            {dinero(
                                                item.precio
                                                * item.cantidad
                                            )}
                                        </strong>

                                        <button
                                            type="button"
                                            className="icon-action danger"
                                            onClick={() =>
                                                quitar(
                                                    item.id
                                                )
                                            }
                                            title="Quitar"
                                        >
                                            <Trash2
                                                size={16}
                                            />
                                        </button>

                                    </div>

                                )
                            )}

                        </div>
                    )}

                    <div className="checkout-area">

                        <div className="form-group">

                            <label>
                                Método de pago
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <select
                                value={
                                    metodoPago
                                }
                                onChange={
                                    cambiarMetodoPago
                                }
                            >
                                <option value="EFECTIVO">
                                    Efectivo
                                </option>

                                <option value="TARJETA">
                                    Tarjeta
                                </option>

                                <option value="TRANSFERENCIA">
                                    Transferencia
                                </option>
                            </select>

                        </div>

                        <div className="pos-total">

                            <span>
                                Total a cobrar
                            </span>

                            <strong>
                                {dinero(
                                    total
                                )}
                            </strong>

                        </div>

                        {metodoPago === "EFECTIVO" && (

                            <div className="cash-calculator">

                                <div className="cash-calculator-header">

                                    <div className="cash-calculator-title">

                                        <Calculator
                                            size={19}
                                        />

                                        <div>

                                            <strong>
                                                Calculadora de cambio
                                            </strong>

                                            <span>
                                                Ingresa cuánto entrega
                                                el cliente.
                                            </span>

                                        </div>

                                    </div>

                                </div>

                                <div className="form-group">

                                    <label>
                                        Efectivo recibido
                                        <span className="required">
                                            *
                                        </span>
                                    </label>

                                    <div className="cash-input">

                                        <span>
                                            $
                                        </span>

                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={
                                                montoRecibido
                                            }
                                            onChange={
                                                (event) => {

                                                    const valor =
                                                        event.target.value;

                                                    if (
                                                        Number(valor)
                                                        < 0
                                                    ) {
                                                        return;
                                                    }

                                                    setMontoRecibido(
                                                        valor
                                                    );

                                                    setError("");
                                                }
                                            }
                                            placeholder="Ej. 500.00"
                                        />

                                    </div>

                                </div>

                                <div className="cash-shortcuts">

                                    <button
                                        type="button"
                                        className="cash-shortcut exact"
                                        onClick={
                                            usarPagoExacto
                                        }
                                        disabled={
                                            total <= 0
                                        }
                                    >
                                        Pago exacto
                                    </button>

                                    {[
                                        50,
                                        100,
                                        200,
                                        500,
                                        1000,
                                    ].map(
                                        (
                                            billete
                                        ) => (

                                            <button
                                                type="button"
                                                className="cash-shortcut"
                                                key={
                                                    billete
                                                }
                                                onClick={() =>
                                                    seleccionarBillete(
                                                        billete
                                                    )
                                                }
                                            >
                                                ${
                                                    billete
                                                }
                                            </button>

                                        )
                                    )}

                                </div>

                                <div className="cash-summary">

                                    <div>

                                        <span>
                                            Total
                                        </span>

                                        <strong>
                                            {dinero(
                                                total
                                            )}
                                        </strong>

                                    </div>

                                    <div>

                                        <span>
                                            Recibido
                                        </span>

                                        <strong>
                                            {dinero(
                                                recibido
                                            )}
                                        </strong>

                                    </div>

                                    {montoRecibido !== "" && (

                                        diferencia >= 0 ? (

                                            <div className="cash-result cash-change">

                                                <span>
                                                    Cambio
                                                </span>

                                                <strong>
                                                    {dinero(
                                                        cambio
                                                    )}
                                                </strong>

                                            </div>

                                        ) : (

                                            <div className="cash-result cash-missing">

                                                <span>
                                                    Faltan
                                                </span>

                                                <strong>
                                                    {dinero(
                                                        faltante
                                                    )}
                                                </strong>

                                            </div>
                                        )
                                    )}

                                </div>

                                {montoRecibido === "" && (

                                    <div className="cash-hint">

                                        <Banknote
                                            size={16}
                                        />

                                        Ingresa el efectivo recibido
                                        antes de cobrar.

                                    </div>
                                )}

                            </div>
                        )}

                        <button
                            type="button"
                            className="btn-primary checkout-button"
                            disabled={
                                carrito.length === 0
                                || procesando
                                || !pagoEfectivoValido
                            }
                            onClick={
                                cobrar
                            }
                        >
                            <CreditCard
                                size={18}
                            />

                            {procesando
                                ? "Procesando..."
                                : `Cobrar ${dinero(total)}`}
                        </button>

                        {carrito.length > 0 && (

                            <button
                                type="button"
                                className="btn-ghost clear-sale-button"
                                onClick={
                                    limpiarVenta
                                }
                            >
                                <Trash2
                                    size={16}
                                />
                                Cancelar venta actual
                            </button>
                        )}

                    </div>

                </section>

            </div>

        </div>
    );
}

export default PuntoVenta;
