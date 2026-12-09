package alpha.sistemaweb.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ClientePlanReservaResponse;
import alpha.sistemaweb.dto.ElegibilidadGrupoResponse;
import alpha.sistemaweb.dto.GrupoClaseRequest;
import alpha.sistemaweb.dto.GrupoClaseResponse;
import alpha.sistemaweb.dto.InscripcionGrupoResponse;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.EstadoSesionClase;
import alpha.sistemaweb.model.GrupoClase;
import alpha.sistemaweb.model.InscripcionGrupo;
import alpha.sistemaweb.model.Instructor;
import alpha.sistemaweb.model.ReservaClase;
import alpha.sistemaweb.model.SesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.GrupoClaseRepository;
import alpha.sistemaweb.repository.InscripcionGrupoRepository;
import alpha.sistemaweb.repository.InstructorRepository;
import alpha.sistemaweb.repository.ReservaClaseRepository;
import alpha.sistemaweb.repository.SesionClaseRepository;
import alpha.sistemaweb.service.ProgramacionClaseService;
import alpha.sistemaweb.service.ReservaClaseService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProgramacionClaseServiceImpl
        implements ProgramacionClaseService {

    private final GrupoClaseRepository grupoRepository;

    private final SesionClaseRepository sesionRepository;

    private final InstructorRepository instructorRepository;

    private final ClienteRepository clienteRepository;

    private final InscripcionGrupoRepository
            inscripcionRepository;

    private final ReservaClaseRepository reservaRepository;

    private final ReservaClaseService reservaClaseService;

    /* =====================================================
       GRUPOS
    ===================================================== */

    @Override
    @Transactional(readOnly = true)
    public List<GrupoClaseResponse> obtenerGrupos(
            TipoServicioReserva tipo) {

        List<GrupoClase> grupos =
                tipo == null
                    ? grupoRepository
                        .findByActivoTrueOrderByFechaInicioDesc()
                    : grupoRepository
                        .findByTipoServicioAndActivoTrueOrderByFechaInicioDesc(
                            tipo);

        return grupos
                .stream()
                .map(this::convertirGrupo)
                .toList();
    }

    @Override
    @Transactional
    public GrupoClaseResponse crearGrupo(
            GrupoClaseRequest request) {

        validarGrupo(
                request);

        Instructor instructor =
                obtenerInstructorCompatible(
                        request.getInstructorId(),
                        request.getTipoServicio());

        GrupoClase grupo =
                GrupoClase.builder()
                        .tipoServicio(
                            request.getTipoServicio())
                        .nombre(
                            request
                                .getNombre()
                                .trim())
                        .instructor(
                            instructor)
                        .diasSemana(
                            request.getDiasSemana())
                        .horaInicio(
                            request.getHoraInicio())
                        .horaFin(
                            request.getHoraFin())
                        .cupoMaximo(
                            request.getCupoMaximo())
                        .fechaInicio(
                            request.getFechaInicio())
                        .fechaFin(
                            request.getFechaFin())
                        .activo(true)
                        .build();

        grupo =
                grupoRepository.save(
                        grupo);

        generarSesiones(
                grupo);

        return convertirGrupo(
                grupo);
    }

    @Override
    @Transactional
    public GrupoClaseResponse actualizarGrupo(
            Long id,
            GrupoClaseRequest request) {

        GrupoClase grupo =
                grupoRepository
                        .findByIdAndActivoTrue(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Grupo no encontrado"));

        long reservas =
                reservaRepository
                        .contarReservasActivasGrupo(
                                id);

        if (reservas > 0) {

            throw new RuntimeException(
                    "El grupo ya tiene reservaciones. Crea otro grupo para cambiar su programación.");
        }

        validarGrupo(
                request);

        Instructor instructor =
                obtenerInstructorCompatible(
                        request.getInstructorId(),
                        request.getTipoServicio());

        grupo.setTipoServicio(
                request.getTipoServicio());

        grupo.setNombre(
                request
                    .getNombre()
                    .trim());

        grupo.setInstructor(
                instructor);

        grupo.setDiasSemana(
                request.getDiasSemana());

        grupo.setHoraInicio(
                request.getHoraInicio());

        grupo.setHoraFin(
                request.getHoraFin());

        grupo.setCupoMaximo(
                request.getCupoMaximo());

        grupo.setFechaInicio(
                request.getFechaInicio());

        grupo.setFechaFin(
                request.getFechaFin());

        grupo =
                grupoRepository.save(
                        grupo);

        sesionRepository
                .deleteByGrupoId(
                        grupo.getId());

        generarSesiones(
                grupo);

        return convertirGrupo(
                grupo);
    }

    @Override
    @Transactional
    public void eliminarGrupo(
            Long id) {

        GrupoClase grupo =
                grupoRepository
                        .findByIdAndActivoTrue(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Grupo no encontrado"));

        if (reservaRepository
                .contarReservasActivasGrupo(id)
                > 0) {

            throw new RuntimeException(
                    "No puedes eliminar un grupo que ya tiene reservaciones.");
        }

        grupo.setActivo(false);

        grupoRepository.save(
                grupo);

        sesionRepository
                .findByGrupoIdAndActivoTrueOrderByFechaAsc(
                        id)
                .forEach(
                        sesion -> {

                            sesion.setActivo(false);

                            sesionRepository.save(
                                    sesion);
                        }
                );
    }

    /* =====================================================
       SESIONES
    ===================================================== */

    @Override
    @Transactional(readOnly = true)
    public List<SesionClaseResponse> obtenerSesiones(
            TipoServicioReserva tipo,
            LocalDate desde,
            LocalDate hasta) {

        if (desde.isAfter(
                hasta)) {

            throw new RuntimeException(
                    "La fecha inicial no puede ser posterior a la final");
        }

        List<SesionClase> sesiones =
                tipo == null
                    ? sesionRepository
                        .findByActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
                            desde,
                            hasta)
                    : sesionRepository
                        .findByGrupoTipoServicioAndActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
                            tipo,
                            desde,
                            hasta);

        return sesiones
                .stream()
                .map(this::convertirSesion)
                .toList();
    }

    @Override
    @Transactional
    public void cancelarSesion(
            Long id) {

        SesionClase sesion =
                sesionRepository
                        .findByIdAndActivoTrue(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Sesión no encontrada"));

        if (sesion.getEstado()
                == EstadoSesionClase.CANCELADA) {

            throw new RuntimeException(
                    "La sesión ya está cancelada");
        }

        sesion.setEstado(
                EstadoSesionClase.CANCELADA);

        sesionRepository.save(
                sesion);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReservaClaseResponse>
            obtenerReservasSesion(
                    Long sesionId) {

        return reservaRepository
                .findBySesionIdAndActivoTrueOrderByClienteNombreAsc(
                        sesionId)
                .stream()
                .map(this::convertirReserva)
                .toList();
    }

    /* =====================================================
       ELEGIBILIDAD CLIENTE -> GRUPO
    ===================================================== */

    @Override
    public ElegibilidadGrupoResponse evaluarClienteGrupo(
            Long grupoId,
            Long clienteId) {

        GrupoClase grupo =
                grupoRepository
                        .findByIdAndActivoTrue(
                                grupoId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Grupo no encontrado"));

        clienteRepository
                .findByIdAndActivoTrue(
                        clienteId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Cliente no encontrado"));

        LocalDateTime ahora = LocalDateTime.now();
        List<SesionClase> sesionesFuturas = sesionRepository
                .findByGrupoIdAndActivoTrueOrderByFechaAsc(grupoId).stream()
                .filter(sesion -> sesion.getEstado() == EstadoSesionClase.PROGRAMADA)
                .filter(sesion -> sesion.iniciaDespuesDe(ahora))
                .toList();

        if (sesionesFuturas.isEmpty()) {
            return ElegibilidadGrupoResponse.builder()
                    .elegible(false)
                    .mensaje("El grupo ya no tiene sesiones futuras disponibles.")
                    .build();
        }

        List<ClientePlanReservaResponse> planes =
                reservaClaseService
                        .obtenerPlanesCliente(
                                clienteId);

        ClientePlanReservaResponse compatible =
                planes.stream()
                        .filter(
                                plan ->
                                    plan.getTipoServicio()
                                    == grupo.getTipoServicio())
                        .filter(
                                plan ->
                                    !"VENCIDO".equals(
                                        plan.getEstado()))
                        .filter(
                                plan ->
                                    sesionesFuturas.stream().anyMatch(sesion ->
                                        !sesion.getFecha().isBefore(plan.getFechaInicio())
                                        && !sesion.getFecha().isAfter(plan.getFechaFin())))
                        .filter(
                                plan ->
                                    plan.getClasesDisponibles()
                                    == null
                                    ||
                                    plan.getClasesDisponibles()
                                    > 0)
                        .findFirst()
                        .orElse(null);

        if (compatible == null) {

            return ElegibilidadGrupoResponse.builder()
                    .elegible(false)
                    .mensaje(
                        "El cliente no tiene un plan con clases disponibles que cubra este grupo.")
                    .build();
        }

        return ElegibilidadGrupoResponse.builder()
                .elegible(true)
                .mensaje(
                    "El cliente puede inscribirse al grupo.")
                .clientePlanId(
                    compatible.getId())
                .planId(
                    compatible.getPlanId())
                .nombrePlan(
                    compatible.getNombrePlan())
                .fechaInicio(
                    compatible.getFechaInicio())
                .fechaFin(
                    compatible.getFechaFin())
                .clasesDisponibles(
                    compatible.getClasesDisponibles())
                .build();
    }

    /* =====================================================
       INSCRIPCIÓN AL GRUPO
    ===================================================== */

    /*
     * IMPORTANTE:
     *
     * Este método NO lleva @Transactional.
     *
     * Cada llamada a reservaClaseService
     * administra su propia transacción.
     *
     * Así una sesión que no pueda reservarse
     * no marca toda la inscripción como
     * rollback-only.
     */
    @Override
    public InscripcionGrupoResponse inscribirCliente(
            Long grupoId,
            Long clienteId) {

        GrupoClase grupo =
                grupoRepository
                        .findByIdAndActivoTrue(
                                grupoId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Grupo no encontrado"));

        Cliente cliente =
                clienteRepository
                        .findByIdAndActivoTrue(
                                clienteId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Cliente no encontrado"));

        ElegibilidadGrupoResponse elegibilidad =
                evaluarClienteGrupo(
                        grupoId,
                        clienteId);

        if (!elegibilidad.isElegible()) {

            throw new RuntimeException(
                    elegibilidad.getMensaje());
        }

        List<SesionClase> sesiones =
                sesionRepository
                        .findByGrupoIdAndActivoTrueOrderByFechaAsc(
                                grupoId);

        int creadas = 0;

        int omitidas = 0;

        LocalDateTime ahora = LocalDateTime.now();
        for (SesionClase sesion : sesiones) {

            if (!sesion.iniciaDespuesDe(ahora)) {

                continue;
            }

            if (sesion.getEstado()
                    == EstadoSesionClase.CANCELADA) {

                continue;
            }

            try {

                reservaClaseService
                        .reservarDesdeGrupo(
                                clienteId,
                                sesion.getId());

                creadas++;

            } catch (RuntimeException ex) {

                /*
                 * Casos esperados:
                 *
                 * - paquete sin clases suficientes
                 * - fecha fuera de vigencia
                 * - límite semanal
                 * - sesión llena
                 * - ya estaba reservado
                 *
                 * Cada llamada tiene su propia
                 * transacción, por lo que esto
                 * ya no rompe toda la operación.
                 */
                omitidas++;
            }
        }

        if (creadas == 0) {

            throw new RuntimeException(
                    "No fue posible reservar ninguna sesión del grupo con el plan actual del cliente.");
        }

        InscripcionGrupo inscripcion =
                inscripcionRepository
                        .findByClienteIdAndGrupoIdAndActivoTrue(
                                clienteId,
                                grupoId)
                        .orElseGet(() -> {

                            InscripcionGrupo nueva =
                                    InscripcionGrupo.builder()
                                            .cliente(
                                                cliente)
                                            .grupo(
                                                grupo)
                                            .fechaInscripcion(
                                                LocalDateTime.now())
                                            .activo(true)
                                            .build();

                            return inscripcionRepository.save(
                                    nueva);
                        });

        return InscripcionGrupoResponse.builder()
                .id(
                    inscripcion.getId())
                .clienteId(
                    cliente.getId())
                .nombreCliente(
                    cliente.getNombre()
                    + " "
                    + cliente.getApellidos())
                .grupoId(
                    grupo.getId())
                .nombreGrupo(
                    grupo.getNombre())
                .sesionesReservadas(
                    creadas)
                .build();
    }

    /* =====================================================
       GENERACIÓN AUTOMÁTICA
    ===================================================== */

    private void generarSesiones(
            GrupoClase grupo) {

        LocalDate fecha =
                grupo.getFechaInicio();

        while (!fecha.isAfter(
                grupo.getFechaFin())) {

            if (grupo
                    .getDiasSemana()
                    .contains(
                        fecha.getDayOfWeek())) {

                SesionClase sesion =
                        SesionClase.builder()
                                .grupo(
                                    grupo)
                                .instructor(
                                    grupo.getInstructor())
                                .fecha(
                                    fecha)
                                .horaInicio(
                                    grupo.getHoraInicio())
                                .horaFin(
                                    grupo.getHoraFin())
                                .cupoMaximo(
                                    grupo.getCupoMaximo())
                                .estado(
                                    EstadoSesionClase.PROGRAMADA)
                                .activo(true)
                                .build();

                sesionRepository.save(
                        sesion);
            }

            fecha =
                    fecha.plusDays(1);
        }
    }

    /* =====================================================
       INSTRUCTOR
    ===================================================== */

    private Instructor obtenerInstructorCompatible(
            Long instructorId,
            TipoServicioReserva tipo) {

        Instructor instructor =
                instructorRepository
                        .findByIdAndActivoTrue(
                                instructorId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Instructor no encontrado"));

        if (!instructor
                .getEspecialidades()
                .contains(tipo)) {

            throw new RuntimeException(
                    "El instructor no imparte el servicio seleccionado");
        }

        return instructor;
    }

    /* =====================================================
       VALIDACIÓN GRUPO
    ===================================================== */

    private void validarGrupo(
            GrupoClaseRequest request) {

        if (!request
                .getHoraInicio()
                .isBefore(
                    request.getHoraFin())) {

            throw new RuntimeException(
                    "La hora inicial debe ser anterior a la final");
        }

        if (request
                .getFechaInicio()
                .isAfter(
                    request.getFechaFin())) {

            throw new RuntimeException(
                    "La fecha inicial debe ser anterior a la fecha final");
        }
    }

    /* =====================================================
       CONVERSIONES
    ===================================================== */

    private GrupoClaseResponse convertirGrupo(
            GrupoClase grupo) {

        return GrupoClaseResponse.builder()
                .id(
                    grupo.getId())
                .tipoServicio(
                    grupo.getTipoServicio())
                .nombre(
                    grupo.getNombre())
                .instructorId(
                    grupo
                        .getInstructor()
                        .getId())
                .nombreInstructor(
                    grupo
                        .getInstructor()
                        .getNombre()
                    + " "
                    + grupo
                        .getInstructor()
                        .getApellidos())
                .diasSemana(
                    grupo.getDiasSemana())
                .horaInicio(
                    grupo.getHoraInicio())
                .horaFin(
                    grupo.getHoraFin())
                .cupoMaximo(
                    grupo.getCupoMaximo())
                .fechaInicio(
                    grupo.getFechaInicio())
                .fechaFin(
                    grupo.getFechaFin())
                .activo(
                    grupo.isActivo())
                .build();
    }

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