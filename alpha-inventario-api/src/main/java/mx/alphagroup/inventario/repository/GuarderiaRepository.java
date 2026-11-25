package mx.alphagroup.inventario.repository;

import mx.alphagroup.inventario.entity.RegistroGuarderia;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuarderiaRepository extends JpaRepository<RegistroGuarderia, Long> {

    /** Registros del más reciente al más antiguo. */
    List<RegistroGuarderia> findAllByOrderByFechaHoraIngresoDesc();
}
