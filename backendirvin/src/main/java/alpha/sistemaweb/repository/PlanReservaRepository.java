package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    @Modifying
    @Query("UPDATE PlanReserva p SET p.precio = :precio WHERE p.id = :id AND p.activo = true")
    int actualizarPrecio(@Param("id") Long id, @Param("precio") double precio);
}
