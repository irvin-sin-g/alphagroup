package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.GrupoClase;
import alpha.sistemaweb.model.TipoServicioReserva;

@Repository
public interface GrupoClaseRepository
        extends JpaRepository<GrupoClase, Long> {

    List<GrupoClase>
        findByActivoTrueOrderByFechaInicioDesc();

    List<GrupoClase>
        findByTipoServicioAndActivoTrueOrderByFechaInicioDesc(
            TipoServicioReserva tipoServicio);

    Optional<GrupoClase>
        findByIdAndActivoTrue(Long id);
}