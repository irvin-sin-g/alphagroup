package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.Cita;
import java.time.LocalDateTime;

public record CitaResponse(
        Long id,
        Long usuarioId,
        String usuarioUsername,
        String usuarioNombre,
        String servicio,
        LocalDateTime fechaHora,
        String nombreCompleto,
        String telefono,
        String observaciones,
        String zonaAfectada,
        String motivoConsulta,
        Integer nivelDolor,
        String cirugiasLesiones,
        String zonaTrabajar,
        String objetivo,
        String condicionesMedicas,
        String estado,
        LocalDateTime creadaEn) {

    public static CitaResponse from(Cita c) {
        return new CitaResponse(
                c.getId(),
                c.getUsuarioId(),
                c.getUsuarioCorreo(),
                c.getUsuarioNombre(),
                c.getServicio().name(),
                c.getFechaHora(),
                c.getNombreCompleto(),
                c.getTelefono(),
                c.getObservaciones(),
                c.getZonaAfectada(),
                c.getMotivoConsulta(),
                c.getNivelDolor(),
                c.getCirugiasLesiones(),
                c.getZonaTrabajar(),
                c.getObjetivo() != null ? c.getObjetivo().name() : null,
                c.getCondicionesMedicas(),
                c.getEstado().name(),
                c.getCreadaEn());
    }
}
