package alpha.sistemaweb.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import alpha.sistemaweb.dto.MembresiaRequest;
import alpha.sistemaweb.dto.MembresiaResponse;
import alpha.sistemaweb.model.Membresia;
import alpha.sistemaweb.repository.MembresiaRepository;
import alpha.sistemaweb.service.MembresiaService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MembresiaServiceImpl implements MembresiaService {

    private final MembresiaRepository membresiaRepository;

    @Override
    public List<MembresiaResponse> obtenerTodas() {

        return membresiaRepository.findByActivoTrue()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    public MembresiaResponse obtenerPorId(Long id) {

        Membresia membresia = membresiaRepository.findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Membresía no encontrada"));

        return convertirAResponse(membresia);
    }

    @Override
    public MembresiaResponse crear(MembresiaRequest request) {

        if (membresiaRepository
                .existsByNombreIgnoreCaseAndActivoTrue(request.getNombre())) {

            throw new RuntimeException(
                    "Ya existe una membresía activa con ese nombre");
        }

        Membresia membresia = Membresia.builder()
                .nombre(request.getNombre())
                .duracionDias(request.getDuracionDias())
                .precio(request.getPrecio())
                .descripcion(request.getDescripcion())
                .activo(true)
                .build();

        Membresia membresiaGuardada =
                membresiaRepository.save(membresia);

        return convertirAResponse(membresiaGuardada);
    }

    @Override
    public MembresiaResponse actualizar(
            Long id,
            MembresiaRequest request) {

        Membresia membresia = membresiaRepository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Membresía no encontrada"));

        // Validar que no exista otra membresía activa con el mismo nombre
        if (membresiaRepository
                .existsByNombreIgnoreCaseAndActivoTrueAndIdNot(
                        request.getNombre(),
                        id)) {

            throw new RuntimeException(
                    "Ya existe una membresía activa con ese nombre");
        }

        membresia.setNombre(request.getNombre());
        membresia.setDuracionDias(request.getDuracionDias());
        membresia.setPrecio(request.getPrecio());
        membresia.setDescripcion(request.getDescripcion());

        Membresia membresiaActualizada =
                membresiaRepository.save(membresia);

        return convertirAResponse(membresiaActualizada);
    }

    @Override
    public void eliminar(Long id) {

        Membresia membresia = membresiaRepository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException("Membresía no encontrada"));

        membresia.setActivo(false);

        membresiaRepository.save(membresia);
    }

    private MembresiaResponse convertirAResponse(Membresia membresia) {

        return MembresiaResponse.builder()
                .id(membresia.getId())
                .nombre(membresia.getNombre())
                .duracionDias(membresia.getDuracionDias())
                .precio(membresia.getPrecio())
                .descripcion(membresia.getDescripcion())
                .activo(membresia.isActivo())
                .build();
    }
}