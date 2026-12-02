import {
    Search,
    UserRound,
    X,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import api
    from "../api/axiosConfig";

function ClienteSearch({
    value,
    onChange,
    label = "Cliente",
}) {

    const [
        texto,
        setTexto,
    ] = useState("");

    const [
        resultados,
        setResultados,
    ] = useState([]);

    const [
        cargando,
        setCargando,
    ] = useState(false);

    const [
        abierto,
        setAbierto,
    ] = useState(false);

    useEffect(() => {

        const timer =
            setTimeout(
                async () => {

                    if (value) {
                        return;
                    }

                    try {

                        setCargando(true);

                        const response =
                            await api.get(
                                "/clientes/buscar",
                                {
                                    params: {
                                        q:
                                            texto,
                                    },
                                }
                            );

                        setResultados(
                            response.data
                        );

                    } catch {

                        setResultados([]);

                    } finally {

                        setCargando(false);
                    }

                },
                250
            );

        return () =>
            clearTimeout(
                timer
            );

    }, [
        texto,
        value,
    ]);

    if (value) {

        return (
            <div className="cliente-search-selected">

                <div className="cliente-search-avatar">

                    <UserRound
                        size={19}
                    />

                </div>

                <div>

                    <strong>
                        {value.nombre}{" "}
                        {value.apellidos}
                    </strong>

                    <span>
                        {value.telefono
                            || value.correo
                            || "Cliente registrado"}
                    </span>

                </div>

                <button
                    type="button"
                    className="icon-action"
                    onClick={() => {

                        onChange(null);

                        setTexto("");

                        setAbierto(
                            true
                        );
                    }}
                >

                    <X size={16} />

                </button>

            </div>
        );
    }

    return (
        <div className="cliente-search">

            <label>
                {label}
                <span className="required">
                    *
                </span>
            </label>

            <div className="cliente-search-input">

                <Search
                    size={18}
                />

                <input
                    type="text"
                    placeholder="Nombre, apellidos, teléfono o correo..."
                    value={
                        texto
                    }
                    onFocus={() =>
                        setAbierto(
                            true
                        )
                    }
                    onChange={
                        (event) => {

                            setTexto(
                                event.target.value
                            );

                            setAbierto(
                                true
                            );
                        }
                    }
                />

            </div>

            {abierto && (

                <div className="cliente-search-results">

                    {cargando ? (

                        <div className="cliente-search-empty">
                            Buscando...
                        </div>

                    ) : resultados.length === 0 ? (

                        <div className="cliente-search-empty">
                            No se encontraron clientes.
                        </div>

                    ) : (

                        resultados.map(
                            (cliente) => (

                                <button
                                    key={
                                        cliente.id
                                    }
                                    type="button"
                                    className="cliente-search-result"
                                    onClick={() => {

                                        onChange(
                                            cliente
                                        );

                                        setAbierto(
                                            false
                                        );
                                    }}
                                >

                                    <div className="cliente-search-avatar">

                                        {cliente.tieneFoto ? (

                                            <img
                                                src={
                                                    `${api.defaults.baseURL}/clientes/${cliente.id}/foto?v=${Date.now()}`
                                                }
                                                alt=""
                                            />

                                        ) : (

                                            <UserRound
                                                size={18}
                                            />
                                        )}

                                    </div>

                                    <div>

                                        <strong>
                                            {
                                                cliente.nombre
                                            }{" "}
                                            {
                                                cliente.apellidos
                                            }
                                        </strong>

                                        <span>
                                            {
                                                cliente.telefono
                                                || "Sin teléfono"
                                            }

                                            {cliente.correo
                                                ? ` · ${cliente.correo}`
                                                : ""}
                                        </span>

                                    </div>

                                </button>

                            )
                        )
                    )}

                </div>
            )}

        </div>
    );
}

export default ClienteSearch;