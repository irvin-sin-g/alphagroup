package alpha.sistemaweb.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.SesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;

@Repository
public interface SesionClaseRepository
        extends JpaRepository<SesionClase, Long> {

    List<SesionClase>
        findByActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
            LocalDate desde,
            LocalDate hasta);

    List<SesionClase>
        findByGrupoTipoServicioAndActivoTrueAndFechaBetweenOrderByFechaAscHoraInicioAsc(
            TipoServicioReserva tipoServicio,
            LocalDate desde,
            LocalDate hasta);

    List<SesionClase>
        findByGrupoIdAndActivoTrueOrderByFechaAsc(
            Long grupoId);

    Optional<SesionClase>
        findByIdAndActivoTrue(Long id);

    void deleteByGrupoId(Long grupoId);
}