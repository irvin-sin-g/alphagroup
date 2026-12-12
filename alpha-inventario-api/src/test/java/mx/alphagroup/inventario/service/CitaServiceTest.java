package mx.alphagroup.inventario.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import mx.alphagroup.inventario.dto.CitaRequest;
import mx.alphagroup.inventario.entity.ServicioCita;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.repository.CitaRepository;
import mx.alphagroup.inventario.security.CentralSessionClient;
import mx.alphagroup.inventario.security.CentralSessionUser;
import mx.alphagroup.inventario.security.CentralUserPrincipal;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class CitaServiceTest {
    private static final CentralSessionUser CLIENTE =
            new CentralSessionUser(10L, "Cliente de prueba", "cliente@example.invalid", "CLIENTE", 5L, "5512345678");
    private static final CentralUserPrincipal RECEPCION = new CentralUserPrincipal(
            new CentralSessionUser(20L, "Recepción", "recepcion@example.invalid", "RECEPCIONISTA", null, null));
    private final CitaRepository citas = mock(CitaRepository.class);
    private final CentralSessionClient sesiones = mock(CentralSessionClient.class);
    private final CitaService servicio = new CitaService(citas, sesiones);

    @Test
    void usaLaFichaAunqueLaSolicitudIncluyaOtrosDatos() {
        when(sesiones.clients("sesion")).thenReturn(List.of(CLIENTE));
        when(citas.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        var cita = servicio.crear(solicitud(CLIENTE.id(), "Otro nombre", "9999999999"), RECEPCION, "sesion");

        assertEquals(CLIENTE.id(), cita.usuarioId());
        assertEquals(CLIENTE.nombre(), cita.nombreCompleto());
        assertEquals(CLIENTE.telefono(), cita.telefono());
    }

    @Test
    void utilizaLaFichaDelClienteQueAgendaDesdeSuCuenta() {
        when(citas.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        var cita = servicio.crear(solicitud(null, null, null), new CentralUserPrincipal(CLIENTE), "sesion");

        assertEquals(CLIENTE.telefono(), cita.telefono());
        verify(sesiones, never()).clients(any());
    }

    @Test
    void rechazaUnaFichaIncompletaAunqueLaSolicitudIncluyaTelefono() {
        var sinTelefono = new CentralSessionUser(
                CLIENTE.id(), CLIENTE.nombre(), CLIENTE.correo(), CLIENTE.rol(), CLIENTE.clienteId(), null);
        when(sesiones.clients("sesion")).thenReturn(List.of(sinTelefono));

        var error = assertThrows(NegocioException.class, () ->
                servicio.crear(solicitud(CLIENTE.id(), null, "9999999999"), RECEPCION, "sesion"));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatus());
        verify(citas, never()).save(any());
    }

    @Test
    void conservaLosDatosCapturadosParaUnaCitaSinCuenta() {
        when(citas.save(any())).thenAnswer(invocacion -> invocacion.getArgument(0));

        var cita = servicio.crear(solicitud(null, "  Invitada  ", "5512340000"), RECEPCION, "sesion");

        assertEquals("Invitada", cita.nombreCompleto());
        assertEquals("5512340000", cita.telefono());
        verify(sesiones, never()).clients(any());
    }

    private CitaRequest solicitud(Long id, String nombre, String telefono) {
        return new CitaRequest(ServicioCita.FISIOTERAPIA,
                LocalDate.now(ZoneId.of("America/Mexico_City")).plusDays(1), LocalTime.NOON,
                nombre, telefono, null, id, "Brazo", "Dolor", 2, "Ninguna", null, null, null);
    }
}
