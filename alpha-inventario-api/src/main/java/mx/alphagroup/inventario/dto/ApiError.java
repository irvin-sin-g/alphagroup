package mx.alphagroup.inventario.dto;

import java.time.LocalDateTime;
import java.util.List;

/** Formato único de error para que cualquier front lo interprete igual. */
public record ApiError(LocalDateTime timestamp, int status, String error, String mensaje, List<String> detalles) {

    public static ApiError of(int status, String error, String mensaje, List<String> detalles) {
        return new ApiError(LocalDateTime.now(), status, error, mensaje, detalles);
    }
}
