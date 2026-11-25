package alpha.sistemaweb.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.InstructorRequest;
import alpha.sistemaweb.dto.InstructorResponse;
import alpha.sistemaweb.service.InstructorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/instructores")
@RequiredArgsConstructor
public class InstructorController {

    private final InstructorService service;

    @GetMapping
    public ResponseEntity<List<InstructorResponse>>
            obtenerTodos() {

        return ResponseEntity.ok(
                service.obtenerTodos());
    }

    @PostMapping
    public ResponseEntity<InstructorResponse>
            crear(
                    @Valid
                    @RequestBody
                    InstructorRequest request) {

        return ResponseEntity.ok(
                service.crear(
                    request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InstructorResponse>
            actualizar(
                    @PathVariable
                    Long id,
                    @Valid
                    @RequestBody
                    InstructorRequest request) {

        return ResponseEntity.ok(
                service.actualizar(
                    id,
                    request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void>
            eliminar(
                    @PathVariable
                    Long id) {

        service.eliminar(id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @PutMapping(
        value = "/{id}/foto",
        consumes =
            MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Void>
            guardarFoto(
                    @PathVariable
                    Long id,
                    @RequestPart("foto")
                    MultipartFile foto)
                    throws IOException {

        service.guardarFoto(
                id,
                foto);

        return ResponseEntity
                .noContent()
                .build();
    }

    @GetMapping("/{id}/foto")
    public ResponseEntity<byte[]>
            obtenerFoto(
                    @PathVariable
                    Long id) {

        byte[] foto =
                service.obtenerFoto(id);

        String tipo =
                service.obtenerTipoFoto(id);

        MediaType mediaType =
                tipo == null
                    ? MediaType.IMAGE_JPEG
                    : MediaType.parseMediaType(
                        tipo);

        return ResponseEntity
                .ok()
                .cacheControl(
                    CacheControl.noStore())
                .contentType(
                    mediaType)
                .body(
                    foto);
    }
}