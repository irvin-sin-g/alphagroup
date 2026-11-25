package alpha.sistemaweb.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaPadelResponse;
import alpha.sistemaweb.model.CanchaPadel;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ConfiguracionPadel;
import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.ReservaPadel;
import alpha.sistemaweb.repository.CanchaPadelRepository;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.ConfiguracionPadelRepository;
import alpha.sistemaweb.repository.ReservaPadelRepository;
import alpha.sistemaweb.service.ReservaPadelService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservaPadelServiceImpl
        implements ReservaPadelService {

    private final ClienteRepository
            clienteRepository;

    private final CanchaPadelRepository
            canchaRepository;

    private final ReservaPadelRepository
            reservaRepository;

    private final ConfiguracionPadelRepository
            configuracionRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CanchaPadel>
            obtenerCanchas() {

        return canchaRepository
                .findByActivoTrueOrderByNombreAsc();
    }

    @Override
    @Transactional
    public ReservaPadelResponse reservar(
            ReservaPadelRequest request) {

        Cliente cliente =
                clienteRepository
                        .findByIdAndActivoTrue(
                            request.getClienteId())
                        .orElseThrow(() ->
                            new RuntimeException(
                                "Cliente no encontrado"));

        CanchaPadel cancha =
                canchaRepository
                        .findByIdAndActivoTrue(
                            request.getCanchaId())
                        .orElseThrow(() ->
                            new RuntimeException(
                                "Cancha no encontrada"));

        ConfiguracionPadel configuracion =
                obtenerConfiguracion();

        validarHorario(
                request,
                configuracion);

        long conflictos =
                reservaRepository
                        .contarConflictos(
                            cancha.getId(),
                            request.getFecha(),
                            request.getHoraInicio(),
                            request.getHoraFin(),
                            EstadoReserva.RESERVADA);

        if (conflictos > 0) {

            throw new RuntimeException(
                    "La cancha ya está reservada en ese horario");
        }

        double precioCancha =
                calcularPrecioCancha(
                    request.getHoraInicio(),
                    request.getHoraFin(),
                    configuracion);

        double precioExtras =
                request.getCantidadPalas()
                    * configuracion
                        .getPrecioPala()
                +
                request.getPaquetesPelotas()
                    * configuracion
                        .getPrecioPaquetePelotas();

        ReservaPadel reserva =
                ReservaPadel.builder()
                        .cliente(
                            cliente)
                        .cancha(
                            cancha)
                        .fecha(
                            request.getFecha())
                        .horaInicio(
                            request.getHoraInicio())
                        .horaFin(
                            request.getHoraFin())
                        .cantidadPalas(
                            request.getCantidadPalas())
                        .paquetesPelotas(
                            request.getPaquetesPelotas())
                        .precioCancha(
                            precioCancha)
                        .precioExtras(
                            precioExtras)
                        .total(
                            precioCancha
                            + precioExtras)
                        .fechaRegistro(
                            LocalDateTime.now())
                        .estado(
                            EstadoReserva.RESERVADA)
                        .build();

        return convertir(
                reservaRepository.save(
                    reserva));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservaPadelResponse>
            obtenerReservas(
                    LocalDate desde,
                    LocalDate hasta) {

        if (desde.isAfter(hasta)) {

            throw new RuntimeException(
                    "La fecha inicial no puede ser posterior a la final");
        }

        return reservaRepository
                .findByActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
                    desde,
                    hasta)
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Override
    @Transactional
    public void cancelar(
            Long id) {

        ReservaPadel reserva =
                reservaRepository
                        .findById(id)
                        .filter(
                            ReservaPadel::isActivo)
                        .orElseThrow(() ->
                            new RuntimeException(
                                "Reserva no encontrada"));

        if (reserva.getEstado()
                == EstadoReserva.CANCELADA) {

            throw new RuntimeException(
                    "La reservación ya está cancelada");
        }

        reserva.setEstado(
                EstadoReserva.CANCELADA);

        reservaRepository.save(
                reserva);
    }

    @Override
    @Transactional
    public void eliminar(
            Long id) {

        ReservaPadel reserva =
                reservaRepository
                        .findById(id)
                        .filter(
                            ReservaPadel::isActivo)
                        .orElseThrow(() ->
                            new RuntimeException(
                                "Reserva no encontrada"));

        if (reserva.getEstado()
                != EstadoReserva.CANCELADA) {

            throw new RuntimeException(
                    "Primero debes cancelar la reservación");
        }

        reserva.setActivo(false);

        reservaRepository.save(
                reserva);
    }

    private ConfiguracionPadel
            obtenerConfiguracion() {

        return configuracionRepository
                .findAll()
                .stream()
                .findFirst()
                .orElseThrow(() ->
                    new RuntimeException(
                        "No existe configuración de Pádel"));
    }

    private void validarHorario(
            ReservaPadelRequest request,
            ConfiguracionPadel configuracion) {

        LocalDate fecha =
                request.getFecha();

        LocalTime inicio =
                request.getHoraInicio();

        LocalTime fin =
                request.getHoraFin();

        if (fecha.isBefore(
                LocalDate.now())) {

            throw new RuntimeException(
                    "No puedes reservar una fecha pasada");
        }

        if (!inicio.isBefore(
                fin)) {

            throw new RuntimeException(
                    "La hora de inicio debe ser anterior a la hora de fin");
        }

        if (inicio.isBefore(
                configuracion.getHoraApertura())
                ||
            fin.isAfter(
                configuracion.getHoraCierre())) {

            throw new RuntimeException(
                    "El horario seleccionado está fuera del horario de operación");
        }

        if (inicio.getMinute() != 0
                ||
            fin.getMinute() != 0) {

            throw new RuntimeException(
                    "Las reservaciones deben realizarse por horas completas");
        }

        long horas =
                ChronoUnit.HOURS
                    .between(
                        inicio,
                        fin);

        if (horas < 1) {

            throw new RuntimeException(
                    "La reservación debe durar al menos una hora");
        }

        if (fecha.equals(
                LocalDate.now())
                &&
            !inicio.isAfter(
                LocalTime.now())) {

            throw new RuntimeException(
                    "La hora seleccionada ya pasó");
        }
    }

    private double calcularPrecioCancha(
            LocalTime inicio,
            LocalTime fin,
            ConfiguracionPadel configuracion) {

        double total =
                0;

        LocalTime actual =
                inicio;

        while (actual.isBefore(
                fin)) {

            if (actual.isBefore(
                    configuracion
                        .getHoraCambioTarifa())) {

                total +=
                        configuracion
                            .getTarifaDia();

            } else {

                total +=
                        configuracion
                            .getTarifaNoche();
            }

            actual =
                    actual.plusHours(1);
        }

        return total;
    }

    private ReservaPadelResponse convertir(
            ReservaPadel reserva) {

        return ReservaPadelResponse
                .builder()
                .id(
                    reserva.getId())
                .clienteId(
                    reserva
                        .getCliente()
                        .getId())
                .nombreCliente(
                    reserva
                        .getCliente()
                        .getNombre()
                    + " "
                    + reserva
                        .getCliente()
                        .getApellidos())
                .canchaId(
                    reserva
                        .getCancha()
                        .getId())
                .nombreCancha(
                    reserva
                        .getCancha()
                        .getNombre())
                .fecha(
                    reserva.getFecha())
                .horaInicio(
                    reserva
                        .getHoraInicio())
                .horaFin(
                    reserva
                        .getHoraFin())
                .cantidadPalas(
                    reserva
                        .getCantidadPalas())
                .paquetesPelotas(
                    reserva
                        .getPaquetesPelotas())
                .precioCancha(
                    reserva
                        .getPrecioCancha())
                .precioExtras(
                    reserva
                        .getPrecioExtras())
                .total(
                    reserva.getTotal())
                .estado(
                    reserva.getEstado())
                .build();
    }
}