package alpha.sistemaweb.service.impl;

import java.io.IOException;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import alpha.sistemaweb.dto.InstructorRequest;
import alpha.sistemaweb.dto.InstructorResponse;
import alpha.sistemaweb.model.Instructor;
import alpha.sistemaweb.repository.InstructorRepository;
import alpha.sistemaweb.service.InstructorService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class InstructorServiceImpl
        implements InstructorService {

    private static final long MAX_FOTO =
            5L * 1024L * 1024L;

    private final InstructorRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<InstructorResponse> obtenerTodos() {

        return repository
                .findByActivoTrueOrderByNombreAscApellidosAsc()
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Override
    @Transactional
    public InstructorResponse crear(
            InstructorRequest request) {

        Instructor instructor =
                Instructor.builder()
                        .nombre(
                            request.getNombre().trim())
                        .apellidos(
                            request.getApellidos().trim())
                        .telefono(
                            normalizar(
                                request.getTelefono()))
                        .correo(
                            normalizar(
                                request.getCorreo()))
                        .especialidades(
                            request.getEspecialidades())
                        .activo(true)
                        .build();

        return convertir(
                repository.save(
                    instructor));
    }

    @Override
    @Transactional
    public InstructorResponse actualizar(
            Long id,
            InstructorRequest request) {

        Instructor instructor =
                obtenerEntidad(id);

        instructor.setNombre(
                request.getNombre().trim());

        instructor.setApellidos(
                request.getApellidos().trim());

        instructor.setTelefono(
                normalizar(
                    request.getTelefono()));

        instructor.setCorreo(
                normalizar(
                    request.getCorreo()));

        instructor.setEspecialidades(
                request.getEspecialidades());

        return convertir(
                repository.save(
                    instructor));
    }

    @Override
    @Transactional
    public void eliminar(
            Long id) {

        Instructor instructor =
                obtenerEntidad(id);

        instructor.setActivo(false);

        repository.save(
                instructor);
    }

    @Override
    @Transactional
    public void guardarFoto(
            Long id,
            MultipartFile foto)
            throws IOException {

        Instructor instructor =
                obtenerEntidad(id);

        if (foto == null
                || foto.isEmpty()) {

            throw new RuntimeException(
                    "Selecciona una fotografía");
        }

        if (foto.getSize() > MAX_FOTO) {

            throw new RuntimeException(
                    "La fotografía no puede superar 5 MB");
        }

        String tipo =
                foto.getContentType();

        if (!"image/jpeg".equals(tipo)
                && !"image/png".equals(tipo)) {

            throw new RuntimeException(
                    "La fotografía debe ser JPG o PNG");
        }

        instructor.setFoto(
                foto.getBytes());

        instructor.setFotoTipoContenido(
                tipo);

        repository.save(
                instructor);
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] obtenerFoto(
            Long id) {

        Instructor instructor =
                obtenerEntidad(id);

        if (instructor.getFoto() == null
                || instructor.getFoto().length == 0) {

            throw new RuntimeException(
                    "El instructor no tiene fotografía");
        }

        return instructor.getFoto();
    }

    @Override
    @Transactional(readOnly = true)
    public String obtenerTipoFoto(
            Long id) {

        return obtenerEntidad(id)
                .getFotoTipoContenido();
    }

    @Override
    @Transactional(readOnly = true)
    public Instructor obtenerEntidad(
            Long id) {

        return repository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Instructor no encontrado"));
    }

    private String normalizar(
            String texto) {

        if (texto == null
                || texto.isBlank()) {

            return null;
        }

        return texto.trim();
    }

    private InstructorResponse convertir(
            Instructor instructor) {

        return InstructorResponse.builder()
                .id(
                    instructor.getId())
                .nombre(
                    instructor.getNombre())
                .apellidos(
                    instructor.getApellidos())
                .telefono(
                    instructor.getTelefono())
                .correo(
                    instructor.getCorreo())
                .especialidades(
                    instructor.getEspecialidades())
                .tieneFoto(
                    instructor.getFoto() != null
                    && instructor.getFoto().length > 0)
                .activo(
                    instructor.isActivo())
                .build();
    }
}