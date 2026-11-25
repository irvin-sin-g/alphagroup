package alpha.sistemaweb.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;

@Repository
public interface UsuarioRepository
        extends JpaRepository<Usuario, Long> {

    Optional<Usuario>
            findByCorreoIgnoreCase(
                    String correo);

    boolean existsByCorreoIgnoreCase(
            String correo);

    Optional<Usuario>
            findByClienteId(
                    Long clienteId);

    boolean existsByClienteId(
            Long clienteId);

    long countByRolAndActivoTrue(
            Rol rol);

    List<Usuario>
            findAllByOrderByNombreAsc();
}