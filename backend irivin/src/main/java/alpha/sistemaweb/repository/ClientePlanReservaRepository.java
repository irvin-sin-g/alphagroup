package alpha.sistemaweb.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.ClientePlanReserva;
import alpha.sistemaweb.model.TipoServicioReserva;

@Repository
public interface ClientePlanReservaRepository
        extends JpaRepository<ClientePlanReserva, Long> {

    List<ClientePlanReserva>
        findByClienteIdAndActivoTrueOrderByFechaInicioDesc(
            Long clienteId);

    Optional<ClientePlanReserva>
        findFirstByClienteIdAndPlanTipoServicioAndActivoTrueOrderByFechaFinDescIdDesc(
            Long clienteId,
            TipoServicioReserva tipoServicio);

    List<ClientePlanReserva>
        findByClienteIdAndPlanTipoServicioAndActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaFinAsc(
            Long clienteId,
            TipoServicioReserva tipoServicio,
            LocalDate fechaInicio,
            LocalDate fechaFin);
}