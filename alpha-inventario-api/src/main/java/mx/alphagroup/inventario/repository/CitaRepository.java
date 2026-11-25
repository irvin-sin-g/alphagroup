package mx.alphagroup.inventario.repository;

import mx.alphagroup.inventario.entity.Cita;
import mx.alphagroup.inventario.entity.EstadoCita;
import mx.alphagroup.inventario.entity.ServicioCita;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CitaRepository extends JpaRepository<Cita, Long> {

    /** Todas las citas, de la más reciente a la más antigua. */
    List<Cita> findAllByOrderByFechaHoraDesc();

    /** Historial de un usuario (cliente). */
    List<Cita> findByUsuarioIdOrderByFechaHoraDesc(Long usuarioId);

    /** Choque de horario: misma fecha/hora y servicio, ignorando las citas canceladas. */
    boolean existsByServicioAndFechaHoraAndEstadoNot(ServicioCita servicio, LocalDateTime fechaHora,
                                                     EstadoCita estado);
}
