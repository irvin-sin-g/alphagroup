package alpha.sistemaweb.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.ClienteMembresiaResponse;
import alpha.sistemaweb.dto.ClienteRequest;
import alpha.sistemaweb.dto.ClienteResponse;
import alpha.sistemaweb.dto.ContratacionMembresiaRequest;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.service.ClienteMembresiaService;
import alpha.sistemaweb.service.ClienteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/clientes")
@RequiredArgsConstructor
public class ClienteController {

    private final ClienteService clienteService;
    private final ClienteMembresiaService clienteMembresiaService;

    @GetMapping
    public ResponseEntity<List<ClienteResponse>>
            obtenerTodos() {

        return ResponseEntity.ok(
                clienteService.obtenerTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClienteResponse>
            obtenerPorId(
                    @PathVariable Long id) {

        return ResponseEntity.ok(
                clienteService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<ClienteResponse>
            crear(
                    @Valid
                    @RequestBody
                    ClienteRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        clienteService.crear(
                                request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClienteResponse>
            actualizar(
                    @PathVariable Long id,
                    @Valid
                    @RequestBody
                    ClienteRequest request) {

        return ResponseEntity.ok(
                clienteService.actualizar(
                        id,
                        request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id) {

        clienteService.eliminar(id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @PutMapping(
            value = "/{id}/foto",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Void> guardarFoto(
            @PathVariable Long id,
            @RequestPart("foto")
            MultipartFile foto)
            throws IOException {

        clienteService.guardarFoto(
                id,
                foto);

        return ResponseEntity
                .noContent()
                .build();
    }

    @GetMapping("/{id}/foto")
    public ResponseEntity<byte[]> obtenerFoto(
            @PathVariable Long id) {

        Cliente cliente =
                clienteService
                        .obtenerClienteConFoto(id);

        if (cliente.getFoto() == null
                || cliente.getFoto().length == 0) {

            return ResponseEntity
                    .notFound()
                    .build();
        }

        String tipoContenido =
                cliente.getFotoTipoContenido();

        MediaType mediaType =
                MediaType.IMAGE_JPEG;

        if (tipoContenido != null
                && !tipoContenido.isBlank()) {

            mediaType =
                    MediaType.parseMediaType(
                            tipoContenido);
        }

        return ResponseEntity
                .ok()
                .contentType(mediaType)
                .contentLength(
                        cliente
                                .getFoto()
                                .length)
                .body(
                        cliente.getFoto());
    }

    @DeleteMapping("/{id}/foto")
    public ResponseEntity<Void> eliminarFoto(
            @PathVariable Long id) {

        clienteService.eliminarFoto(id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @PostMapping("/{clienteId}/membresias")
    public ResponseEntity<ClienteMembresiaResponse>
            contratar(
                    @PathVariable
                    Long clienteId,
                    @Valid
                    @RequestBody
                    ContratacionMembresiaRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        clienteMembresiaService
                                .contratar(
                                        clienteId,
                                        request));
    }

    @GetMapping("/{clienteId}/membresias/vigencia-prevista")
    public ClienteMembresiaResponse previsualizarVigencia(
            @PathVariable Long clienteId, @RequestParam Long membresiaId) {
        return clienteMembresiaService.previsualizar(clienteId, membresiaId);
    }

    @PostMapping("/{clienteId}/membresias/renovar")
    public ResponseEntity<ClienteMembresiaResponse>
            renovar(
                    @PathVariable
                    Long clienteId,
                    @Valid
                    @RequestBody
                    ContratacionMembresiaRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        clienteMembresiaService
                                .renovar(
                                        clienteId,
                                        request));
    }

    @GetMapping("/{clienteId}/membresias")
    public ResponseEntity<List<ClienteMembresiaResponse>>
            obtenerHistorial(
                    @PathVariable
                    Long clienteId) {

        return ResponseEntity.ok(
                clienteMembresiaService
                        .obtenerHistorial(
                                clienteId));
    }

    @GetMapping("/{clienteId}/membresia-actual")
    public ResponseEntity<ClienteMembresiaResponse>
            obtenerMembresiaActual(
                    @PathVariable
                    Long clienteId) {

        return ResponseEntity.ok(
                clienteMembresiaService
                        .obtenerMembresiaActual(
                                clienteId));
    }

    @GetMapping("/membresias/vigentes")
    public ResponseEntity<List<ClienteMembresiaResponse>>
            obtenerVigentes() {

        return ResponseEntity.ok(
                clienteMembresiaService
                        .obtenerVigentes());
    }

    @GetMapping("/membresias/proximas-vencer")
    public ResponseEntity<List<ClienteMembresiaResponse>>
            obtenerProximasAVencer(
                    @RequestParam(
                            defaultValue = "7")
                    int dias) {

        return ResponseEntity.ok(
                clienteMembresiaService
                        .obtenerProximasAVencer(
                                dias));
    }

    @GetMapping("/membresias/vencidas")
    public ResponseEntity<List<ClienteMembresiaResponse>>
            obtenerVencidas() {

        return ResponseEntity.ok(
                clienteMembresiaService
                        .obtenerVencidas());
    }
}