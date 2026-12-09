package alpha.sistemaweb.service.impl;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ClientePlanReservaResponse;
import alpha.sistemaweb.dto.CompraPlanReservaRequest;
import alpha.sistemaweb.dto.ReservaClaseRequest;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ClienteMembresia;
import alpha.sistemaweb.model.ClientePlanReserva;
import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.EstadoSesionClase;
import alpha.sistemaweb.model.Membresia;
import alpha.sistemaweb.model.OrigenReservaClase;
import alpha.sistemaweb.model.PlanReserva;
import alpha.sistemaweb.model.ReservaClase;
import alpha.sistemaweb.model.SesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.repository.ClienteMembresiaRepository;
import alpha.sistemaweb.repository.ClientePlanReservaRepository;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.MembresiaRepository;
import alpha.sistemaweb.repository.PlanReservaRepository;
import alpha.sistemaweb.repository.ReservaClaseRepository;
import alpha.sistemaweb.repository.SesionClaseRepository;
import alpha.sistemaweb.service.ReservaClaseService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservaClaseServiceImpl
        implements ReservaClaseService {

    private static final String MEMBRESIA_GYM_INCLUIDA =
            "Acceso Gym incluido en servicio";

    private final ClienteRepository clienteRepository;

    private final PlanReservaRepository planRepository;

    private final ClientePlanReservaRepository
            clientePlanRepository;

    private final SesionClaseRepository sesionRepository;

    private final ReservaClaseRepository reservaRepository;

    private final MembresiaRepository membresiaRepository;

    private final ClienteMembresiaRepository
            clienteMembresiaRepository;

    /* =====================================================
       COMPRA DE PLAN
    ===================================================== */

    @Override
    @Transactional
    public ClientePlanReservaResponse comprarPlan(
            Long clienteId,
            CompraPlanReservaRequest request) {

        Cliente cliente =
                clienteRepository
                        .findActivoParaActualizar(clienteId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cliente no encontrado"));

        PlanReserva plan =
                planRepository
                        .findByIdAndActivoTrue(
                                request.getPlanId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Plan no encontrado"));

        LocalDate hoy =
                LocalDate.now();

        LocalDate inicio =
                hoy;

        var ultimo =
                clientePlanRepository
                        .findFirstByClienteIdAndPlanTipoServicioAndActivoTrueOrderByFechaFinDescIdDesc(
                                clienteId,
                                plan.getTipoServicio());

        if (ultimo.isPresent()
                && !ultimo.get()
                    .getFechaFin()
                    .isBefore(hoy)) {

            inicio =
                    ultimo.get()
                            .getFechaFin()
                            .plusDays(1);
        }

        LocalDate fin =
                inicio.plusDays(
                        plan.getDuracionDias()
                        - 1L);

        ClientePlanReserva registro =
                ClientePlanReserva.builder()
                        .cliente(cliente)
                        .plan(plan)
                        .fechaInicio(inicio)
                        .fechaFin(fin)
                        .precioPagado(
                                plan.getPrecio())
                        .activo(true)
                        .build();

        registro =
                clientePlanRepository.save(
                        registro);

        if (plan.isIncluyeGym()) {

            registrarGymIncluido(
                    cliente,
                    inicio,
                    fin);
        }

        return convertirPlan(
                registro);
    }

    /* =====================================================
       GYM INCLUIDO
    ===================================================== */

    private void registrarGymIncluido(
            Cliente cliente,
            LocalDate inicio,
            LocalDate fin) {

        boolean yaCubierto =
                clienteMembresiaRepository
                        .findByClienteIdAndActivoTrueOrderByFechaInicioDesc(
                                cliente.getId())
                        .stream()
                        .anyMatch(
                                membresia ->
                                        !membresia
                                                .getFechaInicio()
                                                .isAfter(inicio)
                                        &&
                                        !membresia
                                                .getFechaFin()
                                                .isBefore(fin)
                        );

        if (yaCubierto) {

            return;
        }

        Membresia membresia =
                membresiaRepository
                        .findByNombreIgnoreCase(
                                MEMBRESIA_GYM_INCLUIDA)
                        .orElseGet(() ->
                                membresiaRepository.save(
                                        Membresia.builder()
                                                .nombre(
                                                    MEMBRESIA_GYM_INCLUIDA)
                                                .duracionDias(30)
                                                .precio(0)
                                                .descripcion(
                                                    "Acceso generado por un plan de Indoor o Barre que incluye Gym")
                                                .activo(false)
                                                .build()
                                )
                        );

        ClienteMembresia acceso =
                ClienteMembresia.builder()
                        .cliente(cliente)
                        .membresia(membresia)
                        .fechaInicio(inicio)
                        .fechaFin(fin)
                        .precioPagado(0)
                        .activo(true)
                        .build();

        clienteMembresiaRepository.save(
                acceso);
    }

    /* =====================================================
       PLANES DEL CLIENTE
    ===================================================== */

    @Override
    @Transactional(readOnly = true)
    public List<ClientePlanReservaResponse>
            obtenerPlanesCliente(
                    Long clienteId) {

        return clientePlanRepository
                .findByClienteIdAndActivoTrueOrderByFechaInicioDesc(
                        clienteId)
                .stream()
                .map(this::convertirPlan)
                .toList();
    }

    /* =====================================================
       RESERVA INDIVIDUAL
    ===================================================== */

    @Override
    @Transactional
    public ReservaClaseResponse reservar(
            ReservaClaseRequest request) {

        return reservarInterno(
                request.getClienteId(),
                request.getSesionId(),
                OrigenReservaClase.INDIVIDUAL);
    }

    /* =====================================================
       RESERVA DESDE GRUPO
    ===================================================== */

    @Override
    @Transactional
    public ReservaClaseResponse reservarDesdeGrupo(
            Long clienteId,
            Long sesionId) {

        return reservarInterno(
                clienteId,
                sesionId,
                OrigenReservaClase.GRUPO);
    }

    /* =====================================================
       LÓGICA CENTRAL DE RESERVA
    ===================================================== */

    private ReservaClaseResponse reservarInterno(
            Long clienteId,
            Long sesionId,
            OrigenReservaClase origen) {

        Cliente cliente =
                clienteRepository
                        .findByIdAndActivoTrue(
                                clienteId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cliente no encontrado"));

        SesionClase sesion =
                sesionRepository
                        .findByIdAndActivoTrue(
                                sesionId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Clase no encontrada"));

        if (sesion.getEstado()
                == EstadoSesionClase.CANCELADA) {

            throw new RuntimeException(
                    "La clase está cancelada");
        }

        if (!sesion.iniciaDespuesDe(LocalDateTime.now())) {
            throw new RuntimeException("La clase ya inició.");
        }

        if (reservaRepository
                .existsByClienteIdAndSesionIdAndActivoTrueAndEstado(
                        clienteId,
                        sesionId,
                        EstadoReserva.RESERVADA)) {

            throw new RuntimeException(
                    "El cliente ya tiene un lugar reservado en esta clase");
        }

        long ocupados =
                reservaRepository
                        .countBySesionIdAndActivoTrueAndEstado(
                                sesionId,
                                EstadoReserva.RESERVADA);

        if (ocupados
                >= sesion.getCupoMaximo()) {

            throw new RuntimeException(
                    "La clase ya está llena");
        }

        TipoServicioReserva tipo =
                sesion
                        .getGrupo()
                        .getTipoServicio();

        ClientePlanReserva planCliente =
                clientePlanRepository
                        .findByClienteIdAndPlanTipoServicioAndActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaFinAsc(
                                clienteId,
                                tipo,
                                sesion.getFecha(),
                                sesion.getFecha())
                        .stream()
                        .findFirst()
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "El cliente no tiene un plan vigente para la fecha de esta clase"));

        PlanReserva plan =
                planCliente.getPlan();

        /* =============================
           TOTAL DE CLASES
        ============================= */

        if (plan.getCantidadClases()
                != null) {

            long usadas =
                    reservaRepository
                            .contarUsadasPorPlan(
                                    planCliente.getId(),
                                    EstadoReserva.RESERVADA,
                                    EstadoSesionClase.PROGRAMADA);

            if (usadas
                    >= plan.getCantidadClases()) {

                throw new RuntimeException(
                        "El cliente ya utilizó todas las clases de este plan");
            }
        }

        /* =============================
           LÍMITE SEMANAL
        ============================= */

        if (plan.getMaxClasesSemana()
                != null) {

            LocalDate inicioSemana =
                    sesion.getFecha()
                            .with(
                                DayOfWeek.MONDAY);

            LocalDate finSemana =
                    inicioSemana.plusDays(6);

            long usadasSemana =
                    reservaRepository
                            .contarSemanaPorPlan(
                                    planCliente.getId(),
                                    inicioSemana,
                                    finSemana,
                                    EstadoReserva.RESERVADA,
                                    EstadoSesionClase.PROGRAMADA);

            if (usadasSemana
                    >= plan.getMaxClasesSemana()) {

                throw new RuntimeException(
                        "El cliente alcanzó el máximo semanal permitido por su plan");
            }
        }

        ReservaClase reserva =
                ReservaClase.builder()
                        .cliente(cliente)
                        .sesion(sesion)
                        .clientePlanReserva(
                                planCliente)
                        .fechaRegistro(
                                LocalDateTime.now())
                        .estado(
                                EstadoReserva.RESERVADA)
                        .origen(origen)
                        .activo(true)
                        .build();

        return convertirReserva(
                reservaRepository.save(
                        reserva));
    }

    /* =====================================================
       CANCELACIÓN
    ===================================================== */

    @Override
    @Transactional
    public void cancelar(
            Long id) {

        ReservaClase reserva =
                reservaRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Reserva no encontrada"));

        if (reserva.getEstado()
                == EstadoReserva.CANCELADA) {

            throw new RuntimeException(
                    "La reserva ya está cancelada");
        }

        reserva.setEstado(
                EstadoReserva.CANCELADA);

        reservaRepository.save(
                reserva);
    }

    /* =====================================================
       PRÓXIMAS CLASES DISPONIBLES
    ===================================================== */

    @Override
    @Transactional(readOnly = true)
    public List<SesionClaseResponse>
            obtenerDisponibles(
                    TipoServicioReserva tipo,
                    LocalDate desde,
                    LocalDate hasta) {

        if (desde.isAfter(hasta)) {

            throw new RuntimeException(
                    "La fecha inicial no puede ser posterior a la final");
        }

        LocalDateTime ahora = LocalDateTime.now();

        return sesionRepository
                .findByGrupoTipoServicioAndActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
                        tipo,
                        desde,
                        hasta)
                .stream()
                .filter(
                        sesion ->
                                sesion.getEstado()
                                == EstadoSesionClase.PROGRAMADA)
                .filter(sesion -> sesion.iniciaDespuesDe(ahora))
                .map(this::convertirSesion)
                .toList();
    }

    /* =====================================================
       CONVERSIÓN SESIÓN
    ===================================================== */

    private SesionClaseResponse convertirSesion(
            SesionClase sesion) {

        long ocupados =
                reservaRepository
                        .countBySesionIdAndActivoTrueAndEstado(
                                sesion.getId(),
                                EstadoReserva.RESERVADA);

        return SesionClaseResponse.builder()
                .id(
                    sesion.getId())
                .grupoId(
                    sesion.getGrupo().getId())
                .nombreGrupo(
                    sesion.getGrupo().getNombre())
                .tipoServicio(
                    sesion
                        .getGrupo()
                        .getTipoServicio())
                .instructorId(
                    sesion
                        .getInstructor()
                        .getId())
                .nombreInstructor(
                    sesion
                        .getInstructor()
                        .getNombre()
                    + " "
                    + sesion
                        .getInstructor()
                        .getApellidos())
                .fecha(
                    sesion.getFecha())
                .horaInicio(
                    sesion.getHoraInicio())
                .horaFin(
                    sesion.getHoraFin())
                .cupoMaximo(
                    sesion.getCupoMaximo())
                .lugaresOcupados(
                    ocupados)
                .lugaresDisponibles(
                    Math.max(
                        0,
                        sesion.getCupoMaximo()
                        - ocupados))
                .estado(
                    sesion.getEstado())
                .build();
    }

    /* =====================================================
       CONVERSIÓN PLAN
    ===================================================== */

    private ClientePlanReservaResponse convertirPlan(
            ClientePlanReserva registro) {

        PlanReserva plan =
                registro.getPlan();

        long usadas =
                reservaRepository
                        .contarUsadasPorPlan(
                                registro.getId(),
                                EstadoReserva.RESERVADA,
                                EstadoSesionClase.PROGRAMADA);

        Integer disponibles =
                plan.getCantidadClases()
                == null
                    ? null
                    : Math.max(
                        0,
                        plan.getCantidadClases()
                        - (int) usadas);

        LocalDate hoy =
                LocalDate.now();

        String estado;

        if (hoy.isBefore(
                registro.getFechaInicio())) {

            estado = "PENDIENTE";

        } else if (hoy.isAfter(
                registro.getFechaFin())) {

            estado = "VENCIDO";

        } else {

            estado = "VIGENTE";
        }

        return ClientePlanReservaResponse.builder()
                .id(
                    registro.getId())
                .clienteId(
                    registro
                        .getCliente()
                        .getId())
                .nombreCliente(
                    registro
                        .getCliente()
                        .getNombre()
                    + " "
                    + registro
                        .getCliente()
                        .getApellidos())
                .planId(
                    plan.getId())
                .nombrePlan(
                    plan.getNombre())
                .tipoServicio(
                    plan.getTipoServicio())
                .fechaInicio(
                    registro.getFechaInicio())
                .fechaFin(
                    registro.getFechaFin())
                .precioPagado(
                    registro.getPrecioPagado())
                .cantidadClases(
                    plan.getCantidadClases())
                .clasesReservadas(
                    usadas)
                .clasesDisponibles(
                    disponibles)
                .estado(
                    estado)
                .build();
    }

    /* =====================================================
       CONVERSIÓN RESERVA
    ===================================================== */

    private ReservaClaseResponse convertirReserva(
            ReservaClase reserva) {

        SesionClase sesion =
                reserva.getSesion();

        return ReservaClaseResponse.builder()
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
}