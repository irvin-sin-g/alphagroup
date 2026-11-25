package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.Membresia;

@Repository
public interface MembresiaRepository
        extends JpaRepository<Membresia, Long> {

    List<Membresia>
        findByActivoTrue();

    Optional<Membresia>
        findByIdAndActivoTrue(Long id);

    Optional<Membresia>
        findByNombreIgnoreCase(String nombre);

    boolean
        existsByNombreIgnoreCaseAndActivoTrue(
            String nombre);

    boolean
        existsByNombreIgnoreCaseAndActivoTrueAndIdNot(
            String nombre,
            Long id);
}