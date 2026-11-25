package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.ObjetivoMaderoterapia;
import mx.alphagroup.inventario.entity.ServicioCita;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Formulario de cita. Los campos comunes son obligatorios; los específicos de cada servicio
 * se validan en {@code CitaService} según el servicio elegido. {@code usuarioId} solo lo usa
 * el personal para agendar a nombre de un usuario existente (null = cliente sin cuenta).
 */
public record CitaRequest(
        @NotNull ServicioCita servicio,
        @NotNull LocalDate fecha,
        @NotNull LocalTime hora,
        @NotBlank @Size(max = 120) String nombreCompleto,
        @NotBlank @Size(max = 30) String telefono,
        @Size(max = 500) String observaciones,
        Long usuarioId,

        // Fisioterapia
        @Size(max = 120) String zonaAfectada,
        @Size(max = 500) String motivoConsulta,
        @Min(1) @Max(10) Integer nivelDolor,
        @Size(max = 500) String cirugiasLesiones,

        // Maderoterapia
        @Size(max = 120) String zonaTrabajar,
        ObjetivoMaderoterapia objetivo,
        @Size(max = 500) String condicionesMedicas) {
}
