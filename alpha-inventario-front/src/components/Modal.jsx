import { useEffect } from "react";
import { createPortal } from "react-dom";

/** Modal simple y accesible: cierra con Escape o clic en el fondo. */
export default function Modal({ titulo, children, onCerrar, className = "" }) {
  useEffect(() => {
    function alPresionar(e) {
      if (e.key === "Escape") onCerrar();
    }
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);

  return createPortal(
    <div className="modal-fondo" onClick={onCerrar} role="presentation">
      <div
        className={`modal ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-cabecera">
          <h2>{titulo}</h2>
          <button className="btn fantasma cerrar" onClick={onCerrar} aria-label="Cerrar">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
