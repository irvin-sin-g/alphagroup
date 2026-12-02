import {
    Edit3,
    Plus,
    Tags,
    Trash2,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import BackButton
    from "../../components/BackButton";

import {
    actualizarMembresia,
    crearMembresia,
    eliminarMembresia,
    obtenerMembresias,
} from "../../service/membresiaService";

const inicial = {
    nombre: "",
    duracionDias: "",
    precio: "",
    descripcion: "",
};

function PlanesMembresia() {

    const [
        planes,
        setPlanes,
    ] = useState([]);

    const [
        formulario,
        setFormulario,
    ] = useState(inicial);

    const [
        editandoId,
        setEditandoId,
    ] = useState(null);

    const [
        mostrar,
        setMostrar,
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
        cargar();
    }, []);

    const cargar = async () => {

        try {
            setPlanes(
                await obtenerMembresias()
            );
        } catch {
            setError(
                "No se pudieron cargar los planes."
            );
        }
    };

    const cambiar = (
        event
    ) => {

        const {
            name,
            value,
        } = event.target;

        setFormulario(
            (anterior) => ({
                ...anterior,
                [name]: value,
            })
        );
    };

    const cerrar = () => {
        setFormulario(inicial);
        setEditandoId(null);
        setMostrar(false);
        setError("");
    };

    const guardar = async (
        event
    ) => {

        event.preventDefault();

        try {

            const datos = {
                nombre:
                    formulario.nombre,
                duracionDias:
                    Number(
                        formulario.duracionDias
                    ),
                precio:
                    Number(
                        formulario.precio
                    ),
                descripcion:
                    formulario.descripcion,
            };

            if (editandoId) {

                await actualizarMembresia(
                    editandoId,
                    datos
                );

                setMensaje(
                    "Plan actualizado correctamente."
                );

            } else {

                await crearMembresia(
                    datos
                );

                setMensaje(
                    "Plan registrado correctamente."
                );
            }

            cerrar();
            await cargar();

        } catch (err) {

            setError(
                err.response?.data?.mensaje
                || "No se pudo guardar el plan."
            );
        }
    };

    const editar = (
        plan
    ) => {

        setFormulario({
            nombre:
                plan.nombre,
            duracionDias:
                plan.duracionDias,
            precio:
                plan.precio,
            descripcion:
                plan.descripcion || "",
        });

        setEditandoId(
            plan.id
        );

        setMostrar(true);
    };

    const eliminar = async (
        plan
    ) => {

        if (
            !window.confirm(
                `¿Dar de baja el plan ${plan.nombre}?`
            )
        ) {
            return;
        }

        try {

            await eliminarMembresia(
                plan.id
            );

            setMensaje(
                "Plan dado de baja correctamente."
            );

            await cargar();

        } catch (err) {

            setError(
                err.response?.data?.mensaje
                || "No se pudo dar de baja el plan."
            );
        }
    };

    const dinero = (
        valor
    ) =>
        Number(valor)
            .toLocaleString(
                "es-MX",
                {
                    style: "currency",
                    currency: "MXN",
                }
            );

    return (
        <div className="page">

            <BackButton
                to="/membresias"
                label="Volver a membresías"
            />

            <div className="page-header">

                <div>
                    <span className="page-eyebrow">
                        MEMBRESÍAS
                    </span>
                    <h1>
                        Planes
                    </h1>
                    <p>
                        Define duración, precio
                        y descripción de cada plan.
                    </p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => {
                        cerrar();
                        setMostrar(true);
                    }}
                >
                    <Plus size={17} />
                    Nuevo plan
                </button>

            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="alert alert-success">
                    {mensaje}
                </div>
            )}

            {mostrar && (

                <form
                    className="card form-card"
                    onSubmit={guardar}
                >

                    <div className="section-heading">

                        <div>
                            <h2>
                                {editandoId
                                    ? "Editar plan"
                                    : "Nuevo plan"}
                            </h2>

                            <p>
                                <span className="required">
                                    *
                                </span>
                                {" "}
                                Campos obligatorios.
                            </p>
                        </div>

                    </div>

                    <div className="form-grid">

                        <div className="form-group">

                            <label>
                                Nombre del plan
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <input
                                name="nombre"
                                value={
                                    formulario.nombre
                                }
                                onChange={cambiar}
                                placeholder="Ej. Mensual"
                                required
                            />

                            <span className="input-help">
                                Nombre con el que se mostrará
                                al recepcionista y al cliente.
                            </span>

                        </div>

                        <div className="form-group">

                            <label>
                                Duración
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <div className="input-suffix">

                                <input
                                    type="number"
                                    min="1"
                                    name="duracionDias"
                                    value={
                                        formulario.duracionDias
                                    }
                                    onChange={cambiar}
                                    placeholder="30"
                                    required
                                />

                                <span>
                                    días
                                </span>

                            </div>

                            <span className="input-help">
                                Número de días de vigencia.
                            </span>

                        </div>

                        <div className="form-group">

                            <label>
                                Precio
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <div className="input-prefix">
                                <span>
                                    $
                                </span>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    name="precio"
                                    value={
                                        formulario.precio
                                    }
                                    onChange={cambiar}
                                    placeholder="500.00"
                                    required
                                />
                            </div>

                            <span className="input-help">
                                Precio vigente para nuevas
                                contrataciones y renovaciones.
                            </span>

                        </div>

                        <div className="form-group form-full">

                            <label>
                                Descripción
                            </label>

                            <textarea
                                name="descripcion"
                                value={
                                    formulario.descripcion
                                }
                                onChange={cambiar}
                                placeholder="Ej. Acceso al gimnasio durante 30 días."
                                maxLength="255"
                            />

                            <span className="input-help">
                                Máximo 255 caracteres.
                            </span>

                        </div>

                    </div>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={cerrar}
                        >
                            Cancelar
                        </button>

                        <button
                            className="btn-primary"
                            type="submit"
                        >
                            Guardar plan
                        </button>

                    </div>

                </form>
            )}

            <div className="card table-card">

                {planes.length === 0 ? (

                    <div className="empty-state">
                        <Tags size={34} />
                        <h3>
                            Sin planes registrados
                        </h3>
                    </div>

                ) : (

                    <div className="table-responsive">

                        <table className="tabla">

                            <thead>
                                <tr>
                                    <th>
                                        Plan
                                    </th>
                                    <th>
                                        Duración
                                    </th>
                                    <th>
                                        Precio
                                    </th>
                                    <th>
                                        Descripción
                                    </th>
                                    <th>
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody>

                                {planes.map(
                                    (plan) => (

                                        <tr key={plan.id}>

                                            <td>
                                                <strong>
                                                    {plan.nombre}
                                                </strong>
                                            </td>

                                            <td>
                                                {plan.duracionDias}
                                                {" "}
                                                días
                                            </td>

                                            <td>
                                                {dinero(
                                                    plan.precio
                                                )}
                                            </td>

                                            <td>
                                                {plan.descripcion
                                                    || "—"}
                                            </td>

                                            <td>

                                                <div className="table-actions">

                                                    <button
                                                        className="icon-action"
                                                        onClick={() =>
                                                            editar(
                                                                plan
                                                            )
                                                        }
                                                        title="Editar"
                                                    >
                                                        <Edit3
                                                            size={17}
                                                        />
                                                    </button>

                                                    <button
                                                        className="icon-action danger"
                                                        onClick={() =>
                                                            eliminar(
                                                                plan
                                                            )
                                                        }
                                                        title="Dar de baja"
                                                    >
                                                        <Trash2
                                                            size={17}
                                                        />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default PlanesMembresia;