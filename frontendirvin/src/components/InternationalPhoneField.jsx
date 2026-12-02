import {
    useEffect,
    useState,
} from "react";

import PhoneNumberInput
    from "react-phone-number-input/input";

import {
    getCountries,
    getCountryCallingCode,
    isPossiblePhoneNumber,
    parsePhoneNumber,
} from "react-phone-number-input";

import labels
    from "react-phone-number-input/locale/es.json";

function InternationalPhoneField({
    value,
    onChange,
    error,
    required = false,
}) {

    const [
        country,
        setCountry,
    ] = useState("MX");

    useEffect(() => {

        if (!value) {
            return;
        }

        try {

            const parsed =
                parsePhoneNumber(
                    value
                );

            if (parsed?.country) {

                setCountry(
                    parsed.country
                );
            }

        } catch {

            // Se conserva México por defecto.
        }

    }, [value]);

    const cambiarPais =
        (event) => {

            const nuevoPais =
                event.target.value;

            setCountry(
                nuevoPais
            );

            /*
             * Al cambiar el país se limpia el número
             * anterior para evitar conservar una lada
             * que ya no corresponda.
             */
            onChange("");
        };

    const numeroValido =
        !value
        || isPossiblePhoneNumber(
            value
        );

    return (

        <div className="form-group">

            <label>
                Teléfono

                {required && (

                    <span className="required">
                        *
                    </span>
                )}

            </label>

            <div
                className={
                    `phone-field ${
                        error
                        || !numeroValido
                            ? "field-error"
                            : ""
                    }`
                }
            >

                <select
                    className="phone-country"
                    value={
                        country
                    }
                    onChange={
                        cambiarPais
                    }
                    aria-label="País y lada"
                >

                    {getCountries()
                        .sort(
                            (a, b) =>
                                (
                                    labels[a]
                                    || a
                                ).localeCompare(
                                    labels[b]
                                    || b,
                                    "es"
                                )
                        )
                        .map(
                            (codigo) => (

                                <option
                                    key={
                                        codigo
                                    }
                                    value={
                                        codigo
                                    }
                                >

                                    {
                                        labels[codigo]
                                        || codigo
                                    }

                                    {" "}

                                    (+{
                                        getCountryCallingCode(
                                            codigo
                                        )
                                    })

                                </option>
                            )
                        )}

                </select>

                <div className="phone-number-side">

                    <PhoneNumberInput
                        country={
                            country
                        }
                        value={
                            value
                            || undefined
                        }
                        onChange={
                            (numero) =>
                                onChange(
                                    numero
                                    || ""
                                )
                        }
                        placeholder="Número telefónico"
                        className="phone-input"
                    />

                </div>

            </div>

            {!numeroValido
                && value
                && (

                <span className="input-error">
                    Revisa la longitud del número
                    para el país seleccionado.
                </span>
            )}

            {error && (

                <span className="input-error">
                    {error}
                </span>
            )}

            <span className="input-help">
                Selecciona el país. La lada internacional
                se guardará automáticamente.
            </span>

        </div>
    );
}

export default InternationalPhoneField;