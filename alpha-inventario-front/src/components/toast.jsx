import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);

/** Proveedor de notificaciones: muestraToast("mensaje", "ok" | "error"). */
export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([]);
  const siguienteId = useRef(1);

  const muestraToast = useCallback((mensaje, tipo = "ok") => {
    const id = siguienteId.current++;
    setAvisos((actuales) => [...actuales, { id, mensaje, tipo }]);
    setTimeout(() => {
      setAvisos((actuales) => actuales.filter((a) => a.id !== id));
    }, 4500);
  }, []);

  // Se entrega como objeto para que las páginas hagan: const { muestraToast } = useToast();
  const valor = useMemo(() => ({ muestraToast }), [muestraToast]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="toast-contenedor" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className={`toast ${a.tipo}`} role="status">
            {a.mensaje}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
