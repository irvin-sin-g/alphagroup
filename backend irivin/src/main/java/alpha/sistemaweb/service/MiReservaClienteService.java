package alpha.sistemaweb.service;

import java.time.LocalDate;
import java.util.List;

import alpha.sistemaweb.dto.ConfiguracionPadelResponse;
import alpha.sistemaweb.dto.MiReservaClaseRequest;
import alpha.sistemaweb.dto.MiReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.ReservaPadelResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.CanchaPadel;
import alpha.sistemaweb.model.TipoServicioReserva;

public interface MiReservaClienteService {

    List<SesionClaseResponse>
            obtenerClasesDisponibles(
                    TipoServicioReserva tipo,
                    LocalDate desde,
                    LocalDate hasta);

    ReservaClaseResponse reservarClase(
            String correo,
            MiReservaClaseRequest request);

    List<ReservaClaseResponse>
            obtenerMisReservasClase(
                    String correo);

    void cancelarReservaClase(
            String correo,
            Long reservaId);

    List<CanchaPadel>
            obtenerCanchasPadel();

    ConfiguracionPadelResponse
            obtenerConfiguracionPadel();

    ReservaPadelResponse reservarPadel(
            String correo,
            MiReservaPadelRequest request);

    List<ReservaPadelResponse>
            obtenerMisReservasPadel(
                    String correo);

    void cancelarReservaPadel(
            String correo,
            Long reservaId);
}