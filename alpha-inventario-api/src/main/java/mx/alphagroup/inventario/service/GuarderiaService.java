package mx.alphagroup.inventario.service;

import mx.alphagroup.inventario.dto.GuarderiaIngresoRequest;
import mx.alphagroup.inventario.dto.GuarderiaResponse;
import mx.alphagroup.inventario.entity.EstadoGuarderia;
import mx.alphagroup.inventario.entity.RegistroGuarderia;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.repository.GuarderiaRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GuarderiaService {

    private final GuarderiaRepository repository;

    public GuarderiaService(GuarderiaRepository repository) {
        this.repository = repository;
    }

    public List<GuarderiaResponse> listar() {
        return repository.findAllByOrderByFechaHoraIngresoDesc().stream()
                .map(GuarderiaResponse::from)
                .toList();
    }

    /** Registra el ingreso del menor en estado EN_GUARDERIA. */
    @Transactional
    public GuarderiaResponse registrar(GuarderiaIngresoRequest r) {
        RegistroGuarderia registro = new RegistroGuarderia(r.fechaHoraIngreso(), r.nombreMenor(),
                r.nombreEntrega(), r.nombreRecoge());
        return GuarderiaResponse.from(repository.save(registro));
    }

    /** Confirma el egreso del menor: cambia el estado y consigna la fecha y hora del egreso. */
    @Transactional
    public GuarderiaResponse confirmarEgreso(Long id) {
        RegistroGuarderia registro = repository.findById(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND,
                        "El registro " + id + " de guardería no existe."));
        if (registro.getEstado() == EstadoGuarderia.EGRESADO) {
            throw new NegocioException(HttpStatus.CONFLICT,
                    "El menor " + registro.getNombreMenor() + " ya egresó de guardería.");
        }
        registro.setEstado(EstadoGuarderia.EGRESADO);
        registro.setFechaHoraEgreso(LocalDateTime.now());
        return GuarderiaResponse.from(repository.save(registro));
    }
}
