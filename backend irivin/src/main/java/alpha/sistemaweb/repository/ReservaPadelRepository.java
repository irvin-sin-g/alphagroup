package alpha.sistemaweb.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.ReservaPadel;

@Repository
public interface ReservaPadelRepository
        extends JpaRepository<ReservaPadel, Long> {

    @Query("""
        SELECT COUNT(r)
        FROM ReservaPadel r
        WHERE r.activo = true
          AND r.cancha.id = :canchaId
          AND r.fecha = :fecha
          AND r.estado = :estado
          AND r.horaInicio < :horaFin
          AND r.horaFin > :horaInicio
        """)
    long contarConflictos(
            @Param("canchaId")
            Long canchaId,
            @Param("fecha")
            LocalDate fecha,
            @Param("horaInicio")
            LocalTime horaInicio,
            @Param("horaFin")
            LocalTime horaFin,
            @Param("estado")
            EstadoReserva estado);

    List<ReservaPadel>
            findByActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
                    LocalDate desde,
                    LocalDate hasta);

    List<ReservaPadel>
            findByClienteIdAndActivoTrueOrderByFechaDescHoraInicioDesc(
                    Long clienteId);

    Optional<ReservaPadel>
            findByIdAndClienteIdAndActivoTrue(
                    Long id,
                    Long clienteId);
}