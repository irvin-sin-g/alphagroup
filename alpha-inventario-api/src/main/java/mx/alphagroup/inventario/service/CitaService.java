package mx.alphagroup.inventario.service;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import mx.alphagroup.inventario.dto.CitaRequest;
import mx.alphagroup.inventario.dto.CitaResponse;
import mx.alphagroup.inventario.dto.UsuarioResponse;
import mx.alphagroup.inventario.entity.Cita;
import mx.alphagroup.inventario.entity.EstadoCita;
import mx.alphagroup.inventario.entity.ServicioCita;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.repository.CitaRepository;
import mx.alphagroup.inventario.security.CentralSessionClient;
import mx.alphagroup.inventario.security.CentralSessionUser;
import mx.alphagroup.inventario.security.CentralUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CitaService {
    private static final LocalTime APERTURA = LocalTime.of(9, 0);
    private static final LocalTime CIERRE = LocalTime.of(21, 0);
    private static final int INTERVALO_MINUTOS = 30;
    private static final ZoneId ZONA_SEDE = ZoneId.of("America/Mexico_City");

    private final CitaRepository repository;
    private final CentralSessionClient sessions;

    public CitaService(CitaRepository repository, CentralSessionClient sessions) {
        this.repository = repository;
        this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public List<CitaResponse> listar() {
        return repository.findAllByOrderByFechaHoraDesc().stream().map(CitaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<CitaResponse> listarMias(Long usuarioId) {
        return repository.findByUsuarioIdOrderByFechaHoraDesc(usuarioId).stream().map(CitaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarUsuarios(String cookie) {
        return sessions.clients(cookie).stream()
                .map(UsuarioResponse::from)
                .toList();
    }

    @Transactional
    public CitaResponse crear(CitaRequest r, CentralUserPrincipal actor, String cookie) {
        LocalDateTime fechaHora = LocalDateTime.of(r.fecha(), r.hora());
        validarFormulario(r, fechaHora);

        boolean cliente = "CLIENTE".equals(actor.getRolCentral());
        CentralSessionUser titular = null;
        if (cliente) {
            if (r.usuarioId() != null && !r.usuarioId().equals(actor.getId())) {
                throw new NegocioException(HttpStatus.FORBIDDEN, "Solo puedes agendar citas a tu propio nombre.");
            }
            titular = new CentralSessionUser(actor.getId(), actor.getNombre(), actor.getCorreo(), "CLIENTE", actor.getClienteId(), actor.getTelefono());
        } else if (r.usuarioId() != null) {
            titular = sessions.clients(cookie).stream().filter(u -> u.id().equals(r.usuarioId())).findFirst()
                    .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND, "La cuenta seleccionada no existe."));
        }

        String nombre = limpiar(titular == null ? r.nombreCompleto() : titular.nombre());
        String telefono = limpiar(titular == null ? r.telefono() : titular.telefono());
        if (nombre == null || telefono == null) {
            throw new NegocioException(HttpStatus.BAD_REQUEST, titular == null
                    ? "El nombre completo y el teléfono son obligatorios."
                    : "Actualiza el nombre y el teléfono en la ficha del cliente antes de agendar.");
        }
        if (nombre.length() > 120 || telefono.length() > 30) {
            throw new NegocioException(HttpStatus.BAD_REQUEST,
                    "El nombre debe tener hasta 120 caracteres y el teléfono hasta 30.");
        }

        if (repository.existsByServicioAndFechaHoraAndEstadoNot(r.servicio(), fechaHora, EstadoCita.CANCELADA)) {
            throw new NegocioException(HttpStatus.CONFLICT,
                    "Ya existe una cita de " + legible(r.servicio()) + " el " + fechaHora.toLocalDate()
                            + " a las " + horaLegible(fechaHora) + ". Elige otro horario.");
        }

        Cita cita = new Cita(r.servicio(), fechaHora, nombre, telefono,
                limpiar(r.observaciones()), titular == null ? null : titular.id(),
                titular == null ? null : titular.correo(), titular == null ? null : titular.nombre());
        if (r.servicio() == ServicioCita.FISIOTERAPIA) {
            cita.setZonaAfectada(r.zonaAfectada().trim());
            cita.setMotivoConsulta(r.motivoConsulta().trim());
            cita.setNivelDolor(r.nivelDolor());
            cita.setCirugiasLesiones(r.cirugiasLesiones().trim());
        } else {
            cita.setZonaTrabajar(r.zonaTrabajar().trim());
            cita.setObjetivo(r.objetivo());
            cita.setCondicionesMedicas(r.condicionesMedicas().trim());
        }
        return CitaResponse.from(repository.save(cita));
    }

    @Transactional
    public CitaResponse cambiarEstado(Long id, EstadoCita nuevo, CentralUserPrincipal actor) {
        Cita cita = repository.findById(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND, "La cita " + id + " no existe."));
        if ("CLIENTE".equals(actor.getRolCentral())) {
            if (cita.getUsuarioId() == null || !cita.getUsuarioId().equals(actor.getId())) {
                throw new NegocioException(HttpStatus.FORBIDDEN, "Solo puedes modificar tus propias citas.");
            }
            if (nuevo != EstadoCita.CANCELADA) {
                throw new NegocioException(HttpStatus.FORBIDDEN, "Solo puedes cancelar tus citas.");
            }
            if (cita.getEstado() != EstadoCita.PENDIENTE) {
                throw new NegocioException(HttpStatus.CONFLICT, "Solo puedes cancelar citas pendientes.");
            }
        } else {
            if (nuevo == EstadoCita.PENDIENTE) throw new NegocioException(HttpStatus.BAD_REQUEST, "No se puede regresar una cita a PENDIENTE.");
            if (cita.getEstado() == EstadoCita.ATENDIDA || cita.getEstado() == EstadoCita.CANCELADA || cita.getEstado() == nuevo) {
                throw new NegocioException(HttpStatus.CONFLICT, "No se puede cambiar el estado actual de esta cita.");
            }
        }
        cita.setEstado(nuevo);
        return CitaResponse.from(repository.save(cita));
    }

    private void validarFormulario(CitaRequest r, LocalDateTime fechaHora) {
        LocalTime hora = fechaHora.toLocalTime();
        if (hora.isBefore(APERTURA) || hora.isAfter(CIERRE)
                || hora.getMinute() % INTERVALO_MINUTOS != 0 || hora.getSecond() != 0 || hora.getNano() != 0) {
            throw new NegocioException(HttpStatus.BAD_REQUEST,
                    "Selecciona un horario de 09:00 a 21:00 en intervalos de 30 minutos.");
        }
        if (!fechaHora.isAfter(LocalDateTime.now(ZONA_SEDE))) throw new NegocioException(HttpStatus.BAD_REQUEST, "La fecha y la hora de la cita deben ser futuras.");
        if (r.servicio() == ServicioCita.FISIOTERAPIA) {
            requerido(r.zonaAfectada(), "La zona afectada"); requerido(r.motivoConsulta(), "El motivo de consulta o diagnóstico previo");
            requerido(r.cirugiasLesiones(), "El antecedente de cirugías o lesiones previas");
            if (r.nivelDolor() == null || r.nivelDolor() < 1 || r.nivelDolor() > 10) throw new NegocioException(HttpStatus.BAD_REQUEST, "El nivel de dolor debe estar entre 1 y 10.");
        } else {
            requerido(r.zonaTrabajar(), "La zona a trabajar"); requerido(r.condicionesMedicas(), "Las condiciones médicas o contraindicaciones");
            if (r.objetivo() == null) throw new NegocioException(HttpStatus.BAD_REQUEST, "El objetivo de la maderoterapia es obligatorio.");
        }
    }
    private static void requerido(String v, String campo) { if (v == null || v.isBlank()) throw new NegocioException(HttpStatus.BAD_REQUEST, campo + " es obligatorio para este servicio."); }
    private static String limpiar(String v) { return v == null || v.isBlank() ? null : v.trim(); }
    private static String legible(ServicioCita s) { return s == ServicioCita.FISIOTERAPIA ? "fisioterapia" : "maderoterapia"; }
    private static String horaLegible(LocalDateTime v) { return String.format("%02d:%02d", v.getHour(), v.getMinute()); }
}
