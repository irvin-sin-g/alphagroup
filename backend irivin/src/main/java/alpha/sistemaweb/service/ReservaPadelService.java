package alpha.sistemaweb.service;

import java.time.LocalDate;
import java.util.List;

import alpha.sistemaweb.dto.ReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaPadelResponse;
import alpha.sistemaweb.model.CanchaPadel;

public interface ReservaPadelService {

    List<CanchaPadel> obtenerCanchas();

    ReservaPadelResponse reservar(
            ReservaPadelRequest request);

    List<ReservaPadelResponse> obtenerReservas(
            LocalDate desde,
            LocalDate hasta);

    void cancelar(Long id);

    void eliminar(Long id);
}