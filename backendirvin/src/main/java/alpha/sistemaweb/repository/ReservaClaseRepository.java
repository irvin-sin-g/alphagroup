package alpha.sistemaweb.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.EstadoSesionClase;
import alpha.sistemaweb.model.ReservaClase;

@Repository
public interface ReservaClaseRepository
        extends JpaRepository<ReservaClase, Long> {

    boolean existsByClienteIdAndSesionIdAndActivoTrueAndEstado(
            Long clienteId,
            Long sesionId,
            EstadoReserva estado);

    long countBySesionIdAndActivoTrueAndEstado(
            Long sesionId,
            EstadoReserva estado);

    List<ReservaClase>
            findBySesionIdAndActivoTrueOrderByClienteNombreAsc(
                    Long sesionId);

    List<ReservaClase>
            findByClienteIdAndActivoTrueOrderBySesionFechaDescSesionHoraInicioDesc(
                    Long clienteId);

    Optional<ReservaClase>
            findByIdAndClienteIdAndActivoTrue(
                    Long id,
                    Long clienteId);

    @Query("""
        SELECT COUNT(r)
        FROM ReservaClase r
        WHERE r.clientePlanReserva.id = :clientePlanId
          AND r.activo = true
          AND r.estado = :estadoReserva
          AND r.sesion.estado = :estadoSesion
        """)
    long contarUsadasPorPlan(
            @Param("clientePlanId")
            Long clientePlanId,
            @Param("estadoReserva")
            EstadoReserva estadoReserva,
            @Param("estadoSesion")
            EstadoSesionClase estadoSesion);

    @Query("""
        SELECT COUNT(r)
        FROM ReservaClase r
        WHERE r.clientePlanReserva.id = :clientePlanId
          AND r.activo = true
          AND r.estado = :estadoReserva
          AND r.sesion.estado = :estadoSesion
          AND r.sesion.fecha BETWEEN :desde AND :hasta
        """)
    long contarSemanaPorPlan(
            @Param("clientePlanId")
            Long clientePlanId,
            @Param("desde")
            LocalDate desde,
            @Param("hasta")
            LocalDate hasta,
            @Param("estadoReserva")
            EstadoReserva estadoReserva,
            @Param("estadoSesion")
            EstadoSesionClase estadoSesion);

    @Query("""
        SELECT COUNT(r)
        FROM ReservaClase r
        WHERE r.sesion.grupo.id = :grupoId
          AND r.activo = true
          AND r.estado = alpha.sistemaweb.model.EstadoReserva.RESERVADA
        """)
    long contarReservasActivasGrupo(
            @Param("grupoId")
            Long grupoId);
}