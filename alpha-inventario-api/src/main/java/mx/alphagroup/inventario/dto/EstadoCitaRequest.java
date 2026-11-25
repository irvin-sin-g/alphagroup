package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.EstadoCita;
import jakarta.validation.constraints.NotNull;

/** Cambio de estado de una cita (confirmar, cancelar o marcar como atendida). */
public record EstadoCitaRequest(@NotNull EstadoCita estado) {
}
