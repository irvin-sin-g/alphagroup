package alpha.sistemaweb.service;

import java.io.IOException;
import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.InstructorRequest;
import alpha.sistemaweb.dto.InstructorResponse;
import alpha.sistemaweb.model.Instructor;

public interface InstructorService {

    List<InstructorResponse> obtenerTodos();

    InstructorResponse crear(
            InstructorRequest request);

    InstructorResponse actualizar(
            Long id,
            InstructorRequest request);

    void eliminar(Long id);

    void guardarFoto(
            Long id,
            MultipartFile foto)
            throws IOException;

    byte[] obtenerFoto(Long id);

    String obtenerTipoFoto(Long id);

    Instructor obtenerEntidad(Long id);
}