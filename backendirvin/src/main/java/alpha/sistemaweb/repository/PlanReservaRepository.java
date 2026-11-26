package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.PlanReserva;
import alpha.sistemaweb.model.TipoServicioReserva;

@Repository
public interface PlanReservaRepository
        extends JpaRepository<PlanReserva, Long> {

    List<PlanReserva>
        findByTipoServicioAndActivoTrueOrderByPrecioAsc(
            TipoServicioReserva tipoServicio);

    List<PlanReserva>
        findByActivoTrueOrderByTipoServicioAscPrecioAsc();

    Optional<PlanReserva>
        findByIdAndActivoTrue(Long id);
}