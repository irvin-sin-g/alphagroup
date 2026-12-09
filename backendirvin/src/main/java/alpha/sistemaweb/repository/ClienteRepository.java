package alpha.sistemaweb.repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.Cliente;

@Repository
public interface ClienteRepository
        extends JpaRepository<Cliente, Long> {

    List<Cliente> findByActivoTrue();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Cliente c where c.id = :id and c.activo = true")
    Optional<Cliente> findActivoParaActualizar(@Param("id") Long id);

    Optional<Cliente> findByIdAndActivoTrue(
            Long id);

    List<Cliente>
            findByActivoTrueAndCorreoIgnoreCase(
                    String correo);

    List<Cliente>
            findByActivoTrueAndTelefono(
                    String telefono);

    @Query("""
        SELECT c
        FROM Cliente c
        WHERE c.activo = true
          AND (
              :texto = ''
              OR LOWER(c.nombre)
                    LIKE LOWER(CONCAT('%', :texto, '%'))
              OR LOWER(c.apellidos)
                    LIKE LOWER(CONCAT('%', :texto, '%'))
              OR LOWER(CONCAT(c.nombre, ' ', c.apellidos))
                    LIKE LOWER(CONCAT('%', :texto, '%'))
              OR COALESCE(c.telefono, '')
                    LIKE CONCAT('%', :texto, '%')
              OR LOWER(COALESCE(c.correo, ''))
                    LIKE LOWER(CONCAT('%', :texto, '%'))
          )
        ORDER BY c.nombre, c.apellidos
        """)
    List<Cliente> buscarActivos(
            @Param("texto")
            String texto,
            Pageable pageable);
}