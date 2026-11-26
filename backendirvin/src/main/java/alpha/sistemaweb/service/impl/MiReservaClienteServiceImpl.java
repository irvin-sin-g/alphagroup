package alpha.sistemaweb.service.impl;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ConfiguracionPadelResponse;
import alpha.sistemaweb.dto.MiReservaClaseRequest;
import alpha.sistemaweb.dto.MiReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaClaseRequest;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.ReservaPadelRequest;
import alpha.sistemaweb.dto.ReservaPadelResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.CanchaPadel;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ReservaClase;
import alpha.sistemaweb.model.ReservaPadel;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.SesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.ReservaClaseRepository;
import alpha.sistemaweb.repository.ReservaPadelRepository;
import alpha.sistemaweb.repository.UsuarioRepository;
import alpha.sistemaweb.service.ConfiguracionPadelService;
import alpha.sistemaweb.service.MiReservaClienteService;
import alpha.sistemaweb.service.ReservaClaseService;
import alpha.sistemaweb.service.ReservaPadelService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MiReservaClienteServiceImpl
        implements MiReservaClienteService {

    private final UsuarioRepository
            usuarioRepository;

    private final ReservaClaseRepository
            reservaClaseRepository;

    private final ReservaPadelRepository
            reservaPadelRepository;

    private final ReservaClaseService
            reservaClaseService;

    private final ReservaPadelService
            reservaPadelService;

    private final ConfiguracionPadelService
            configuracionPadelService;

    @Override
    @Transactional(readOnly = true)
    public List<SesionClaseResponse>
            obtenerClasesDisponibles(
                    TipoServicioReserva tipo,
                    LocalDate desde,
                    LocalDate hasta) {

        return reservaClaseService
                .obtenerDisponibles(
                        tipo,
                        desde,
                        hasta);
    }

    @Override
    @Transactional
    public ReservaClaseResponse
            reservarClase(
                    String correo,
                    MiReservaClaseRequest request) {

        Cliente cliente =
                obtenerCliente(
                        correo);

        ReservaClaseRequest reserva =
                new ReservaClaseRequest();

        reserva.setClienteId(
                cliente.getId());

        reserva.setSesionId(
                request.getSesionId());

        return reservaClaseService
                .reservar(
                        reserva);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservaClaseResponse>
            obtenerMisReservasClase(
                    String correo) {

        Cliente cliente =
                obtenerCliente(
                        correo);

        return reservaClaseRepository
                .findByClienteIdAndActivoTrueOrderBySesionFechaDescSesionHoraInicioDesc(
                        cliente.getId())
                .stream()
                .map(this::convertirReservaClase)
                .toList();
    }

    @Override
    @Transactional
    public void cancelarReservaClase(
            String correo,
            Long reservaId) {

        Cliente cliente =
                obtenerCliente(
                        correo);

        reservaClaseRepository
                .findByIdAndClienteIdAndActivoTrue(
                        reservaId,
                        cliente.getId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "La reserva no existe o no pertenece a tu cuenta"));

        reservaClaseService
                .cancelar(
                        reservaId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CanchaPadel>
            obtenerCanchasPadel() {

        return reservaPadelService
                .obtenerCanchas();
    }

    @Override
    @Transactional(readOnly = true)
    public ConfiguracionPadelResponse
            obtenerConfiguracionPadel() {

        return configuracionPadelService
                .obtener();
    }

    @Override
    @Transactional
    public ReservaPadelResponse
            reservarPadel(
                    String correo,
                    MiReservaPadelRequest request) {

        Cliente cliente =
                obtenerCliente(
                        correo);

        ReservaPadelRequest reserva =
                new ReservaPadelRequest();

        reserva.setClienteId(
                cliente.getId());

        reserva.setCanchaId(
                request.getCanchaId());

        reserva.setFecha(
                request.getFecha());

        reserva.setHoraInicio(
                request.getHoraInicio());

        reserva.setHoraFin(
                request.getHoraFin());

        reserva.setCantidadPalas(
                request.getCantidadPalas());

        reserva.setPaquetesPelotas(
                request.getPaquetesPelotas());

        return reservaPadelService
                .reservar(
                        reserva);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservaPadelResponse>
            obtenerMisReservasPadel(
                    String correo) {

        Cliente cliente =
                obtenerCliente(
                        correo);

        return reservaPadelRepository
                .findByClienteIdAndActivoTrueOrderByFechaDescHoraInicioDesc(
                        cliente.getId())
                .stream()
                .map(this::convertirReservaPadel)
                .toList();
    }

    @Override
    @Transactional
    public void cancelarReservaPadel(
            String correo,
            Long reservaId) {

        Cliente cliente =
                obtenerCliente(
                        correo);

        reservaPadelRepository
                .findByIdAndClienteIdAndActivoTrue(
                        reservaId,
                        cliente.getId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "La reservación no existe o no pertenece a tu cuenta"));

        reservaPadelService
                .cancelar(
                        reservaId);
    }

    private Cliente obtenerCliente(
            String correo) {

        Usuario usuario =
                usuarioRepository
                        .findByCorreoIgnoreCase(
                                correo)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Usuario no encontrado"));

        if (usuario.getRol()
                != Rol.CLIENTE) {

            throw new RuntimeException(
                    "Esta operación está disponible únicamente para clientes");
        }

        Cliente cliente =
                usuario.getCliente();

        if (cliente == null
                || !cliente.isActivo()) {

            throw new RuntimeException(
                    "Tu cuenta no tiene un cliente activo relacionado");
        }

        return cliente;
    }

    private ReservaClaseResponse
            convertirReservaClase(
                    ReservaClase reserva) {

        SesionClase sesion =
                reserva.getSesion();

        return ReservaClaseResponse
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
                .sesionId(
                        sesion.getId())
                .grupoId(
                        sesion
                            .getGrupo()
                            .getId())
                .nombreGrupo(
                        sesion
                            .getGrupo()
                            .getNombre())
                .tipoServicio(
                        sesion
                            .getGrupo()
                            .getTipoServicio())
                .fecha(
                        sesion.getFecha())
                .horaInicio(
                        sesion.getHoraInicio())
                .horaFin(
                        sesion.getHoraFin())
                .nombreInstructor(
                        sesion
                            .getInstructor()
                            .getNombre()
                        + " "
                        + sesion
                            .getInstructor()
                            .getApellidos())
                .estado(
                        reserva.getEstado())
                .origen(
                        reserva.getOrigen())
                .build();
    }

    private ReservaPadelResponse
            convertirReservaPadel(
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
                        reserva.getHoraInicio())
                .horaFin(
                        reserva.getHoraFin())
                .cantidadPalas(
                        reserva.getCantidadPalas())
                .paquetesPelotas(
                        reserva.getPaquetesPelotas())
                .precioCancha(
                        reserva.getPrecioCancha())
                .precioExtras(
                        reserva.getPrecioExtras())
                .total(
                        reserva.getTotal())
                .estado(
                        reserva.getEstado())
                .build();
    }
}