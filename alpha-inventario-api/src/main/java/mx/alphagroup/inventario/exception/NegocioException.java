package mx.alphagroup.inventario.exception;

import org.springframework.http.HttpStatus;

/** Error de regla de negocio con el código HTTP que debe devolver la API. */
public class NegocioException extends RuntimeException {

    private final HttpStatus status;

    public NegocioException(HttpStatus status, String mensaje) {
        super(mensaje);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
