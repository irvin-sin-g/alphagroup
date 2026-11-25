package alpha.sistemaweb.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ElegibilidadGrupoResponse;
import alpha.sistemaweb.dto.GrupoClaseRequest;
import alpha.sistemaweb.dto.GrupoClaseResponse;
import alpha.sistemaweb.dto.InscripcionGrupoResponse;
import alpha.sistemaweb.dto.ReservaClaseResponse;
import alpha.sistemaweb.dto.SesionClaseResponse;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.service.ProgramacionClaseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/programacion-clases")
@RequiredArgsConstructor
public class ProgramacionClaseController {

    private final ProgramacionClaseService service;

    @GetMapping("/grupos")
    public ResponseEntity<List<GrupoClaseResponse>>
            grupos(
                    @RequestParam(
                        required = false
                    )
                    TipoServicioReserva tipo) {

        return ResponseEntity.ok(
                service.obtenerGrupos(
                        tipo));
    }

    @PostMapping("/grupos")
    public ResponseEntity<GrupoClaseResponse>
            crearGrupo(
                    @Valid
                    @RequestBody
                    GrupoClaseRequest request) {

        return ResponseEntity.ok(
                service.crearGrupo(
                        request));
    }

    @PutMapping("/grupos/{id}")
    public ResponseEntity<GrupoClaseResponse>
            actualizarGrupo(
                    @PathVariable
                    Long id,
                    @Valid
                    @RequestBody
                    GrupoClaseRequest request) {

        return ResponseEntity.ok(
                service.actualizarGrupo(
                        id,
                        request));
    }

    @DeleteMapping("/grupos/{id}")
    public ResponseEntity<Void>
            eliminarGrupo(
                    @PathVariable
                    Long id) {

        service.eliminarGrupo(
                id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @GetMapping("/sesiones")
    public ResponseEntity<List<SesionClaseResponse>>
            sesiones(
                    @RequestParam(
                        required = false
                    )
                    TipoServicioReserva tipo,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate desde,

                    @RequestParam
                    @DateTimeFormat(
                        iso =
                            DateTimeFormat.ISO.DATE
                    )
                    LocalDate hasta) {

        return ResponseEntity.ok(
                service.obtenerSesiones(
                        tipo,
                        desde,
                        hasta));
    }

    @PutMapping(
        "/sesiones/{id}/cancelar"
    )
    public ResponseEntity<Void>
            cancelarSesion(
                    @PathVariable
                    Long id) {

        service.cancelarSesion(
                id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @GetMapping(
        "/sesiones/{id}/reservas"
    )
    public ResponseEntity<List<ReservaClaseResponse>>
            reservasSesion(
                    @PathVariable
                    Long id) {

        return ResponseEntity.ok(
                service.obtenerReservasSesion(
                        id));
    }

    @GetMapping(
        "/grupos/{grupoId}/clientes/{clienteId}/elegibilidad"
    )
    public ResponseEntity<ElegibilidadGrupoResponse>
            elegibilidad(
                    @PathVariable
                    Long grupoId,

                    @PathVariable
                    Long clienteId) {

        return ResponseEntity.ok(
                service.evaluarClienteGrupo(
                        grupoId,
                        clienteId));
    }

    @PostMapping(
        "/grupos/{grupoId}/clientes/{clienteId}"
    )
    public ResponseEntity<InscripcionGrupoResponse>
            inscribirGrupo(
                    @PathVariable
                    Long grupoId,

                    @PathVariable
                    Long clienteId) {

        return ResponseEntity.ok(
                service.inscribirCliente(
                        grupoId,
                        clienteId));
    }
}