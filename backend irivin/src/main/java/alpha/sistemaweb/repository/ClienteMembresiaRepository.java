package alpha.sistemaweb.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.ClienteMembresia;

@Repository
public interface ClienteMembresiaRepository
        extends JpaRepository<ClienteMembresia, Long> {

    List<ClienteMembresia>
            findByClienteIdAndActivoTrueOrderByFechaInicioDesc(
                    Long clienteId);

    Optional<ClienteMembresia>
    findFirstByClienteIdAndActivoTrueOrderByFechaFinDescIdDesc(
            Long clienteId);

    Optional<ClienteMembresia>
    findFirstByClienteIdAndActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaFinDescIdDesc(
            Long clienteId,
            LocalDate fechaInicio,
            LocalDate fechaFin);

    List<ClienteMembresia>
            findByActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqual(
                    LocalDate fechaInicio,
                    LocalDate fechaFin);

    List<ClienteMembresia>
            findByActivoTrueAndFechaInicioLessThanEqualAndFechaFinBetween(
                    LocalDate fechaInicio,
                    LocalDate fechaFinInicial,
                    LocalDate fechaFinFinal);

    @Query("""
            SELECT cm
            FROM ClienteMembresia cm
            WHERE cm.activo = true
              AND cm.cliente.activo = true
              AND cm.fechaFin < :hoy
              AND NOT EXISTS (
                    SELECT cm2.id
                    FROM ClienteMembresia cm2
                    WHERE cm2.cliente.id = cm.cliente.id
                      AND cm2.activo = true
                      AND (
                            cm2.fechaFin > cm.fechaFin
                            OR (
                                cm2.fechaFin = cm.fechaFin
                                AND cm2.id > cm.id
                            )
                      )
              )
            """)
    List<ClienteMembresia> findClientesVencidos(
            @Param("hoy") LocalDate hoy);
}