package alpha.sistemaweb.service;

import java.util.List;

import alpha.sistemaweb.dto.PlanReservaRequest;
import alpha.sistemaweb.dto.PlanReservaResponse;
import alpha.sistemaweb.model.TipoServicioReserva;

public interface PlanReservaService {

    List<PlanReservaResponse>
        obtenerTodos();

    List<PlanReservaResponse>
        obtenerPorServicio(
            TipoServicioReserva tipo);

    PlanReservaResponse crear(
            PlanReservaRequest request);

    PlanReservaResponse actualizar(
            Long id,
            PlanReservaRequest request);

    void eliminar(Long id);

    void actualizarPrecio(Long id, double precio);
}
