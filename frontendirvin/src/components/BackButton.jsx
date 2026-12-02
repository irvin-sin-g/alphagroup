import {
    ArrowLeft,
} from "lucide-react";

import {
    useNavigate,
} from "react-router-dom";

function BackButton({
    to,
    label = "Volver",
}) {

    const navigate =
        useNavigate();

    const regresar = () => {

        if (to) {
            navigate(to);
            return;
        }

        navigate(-1);
    };

    return (
        <button
            type="button"
            className="back-button"
            onClick={regresar}
        >
            <ArrowLeft size={17} />
            {label}
        </button>
    );
}

export default BackButton;