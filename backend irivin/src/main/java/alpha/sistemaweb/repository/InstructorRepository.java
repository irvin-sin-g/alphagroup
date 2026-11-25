package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.Instructor;

@Repository
public interface InstructorRepository
        extends JpaRepository<Instructor, Long> {

    List<Instructor>
        findByActivoTrueOrderByNombreAscApellidosAsc();

    Optional<Instructor>
        findByIdAndActivoTrue(Long id);
}