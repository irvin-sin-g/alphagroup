package alpha.sistemaweb.service;

import java.time.LocalDate;
import java.util.List;

import alpha.sistemaweb.dto.ClientePlanReservaResponse;
import alpha.sistemaweb.dto.CompraPlanReservaRequest;
import alpha.sistemaweb.dto.ReservaClaseRequest;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.TipoServicioReserva;

public interface ReservaClaseService {

    ClientePlanReservaResponse comprarPlan(
            Long clienteId,
            CompraPlanReservaRequest request);

    List<ClientePlanReservaResponse>
        obtenerPlanesCliente(
            Long clienteId);

    ReservaClaseResponse reservar(
            ReservaClaseRequest request);

    ReservaClaseResponse reservarDesdeGrupo(
            Long clienteId,
            Long sesionId);

    void cancelar(Long id);

    List<SesionClaseResponse> obtenerDisponibles(
            TipoServicioReserva tipo,
            LocalDate desde,
            LocalDate hasta);
}