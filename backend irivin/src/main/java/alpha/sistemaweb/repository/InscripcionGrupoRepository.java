package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.InscripcionGrupo;

@Repository
public interface InscripcionGrupoRepository
        extends JpaRepository<InscripcionGrupo, Long> {

    Optional<InscripcionGrupo>
        findByClienteIdAndGrupoIdAndActivoTrue(
            Long clienteId,
            Long grupoId);

    List<InscripcionGrupo>
        findByGrupoIdAndActivoTrue(
            Long grupoId);
}