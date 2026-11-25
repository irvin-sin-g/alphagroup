package alpha.sistemaweb.service;

import java.time.LocalDate;
import java.util.List;

import alpha.sistemaweb.dto.ElegibilidadGrupoResponse;
import alpha.sistemaweb.dto.GrupoClaseRequest;
import alpha.sistemaweb.dto.GrupoClaseResponse;
import alpha.sistemaweb.dto.InscripcionGrupoResponse;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.TipoServicioReserva;

public interface ProgramacionClaseService {

    List<GrupoClaseResponse> obtenerGrupos(
            TipoServicioReserva tipo);

    GrupoClaseResponse crearGrupo(
            GrupoClaseRequest request);

    GrupoClaseResponse actualizarGrupo(
            Long id,
            GrupoClaseRequest request);

    void eliminarGrupo(Long id);

    List<SesionClaseResponse> obtenerSesiones(
            TipoServicioReserva tipo,
            LocalDate desde,
            LocalDate hasta);

    void cancelarSesion(Long id);

    List<ReservaClaseResponse>
        obtenerReservasSesion(
            Long sesionId);

    ElegibilidadGrupoResponse evaluarClienteGrupo(
            Long grupoId,
            Long clienteId);

    InscripcionGrupoResponse inscribirCliente(
            Long grupoId,
            Long clienteId);
}