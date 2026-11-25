package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.RegistroGuarderia;
import java.time.LocalDateTime;

public record GuarderiaResponse(Long id, LocalDateTime fechaHoraIngreso, String nombreMenor,
                                String nombreEntrega, String nombreRecoge, String estado,
                                LocalDateTime fechaHoraEgreso) {

    public static GuarderiaResponse from(RegistroGuarderia r) {
        return new GuarderiaResponse(r.getId(), r.getFechaHoraIngreso(), r.getNombreMenor(),
                r.getNombreEntrega(), r.getNombreRecoge(), r.getEstado().name(), r.getFechaHoraEgreso());
    }
}
