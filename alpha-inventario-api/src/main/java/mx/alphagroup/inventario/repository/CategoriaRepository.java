package mx.alphagroup.inventario.repository;

import mx.alphagroup.inventario.entity.Categoria;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findByActivaTrueOrderByNombreAsc();

    Optional<Categoria> findByIdAndActivaTrue(Long id);

    /** Incluye dadas de baja: el nombre no se puede reutilizar (misma regla que los productos). */
    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);
}
