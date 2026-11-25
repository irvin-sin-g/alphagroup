package mx.alphagroup.inventario.repository;

import mx.alphagroup.inventario.entity.Producto;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByActivoTrueOrderByNombreAsc();

    List<Producto> findByActivoTrueAndNombreContainingIgnoreCaseOrderByNombreAsc(String texto);

    Optional<Producto> findByIdAndActivoTrue(Long id);

    /** Productos desactivados (status 0, baja lógica): solo existen en categorías de venta. */
    List<Producto> findByActivoFalseOrderByNombreAsc();

    /** Productos desactivados con búsqueda opcional por nombre. */
    List<Producto> findByActivoFalseAndNombreContainingIgnoreCaseOrderByNombreAsc(String texto);

    /** Localiza un producto desactivado para poder reactivarlo (status 0 → 1). */
    Optional<Producto> findByIdAndActivoFalse(Long id);

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);

    /** Bloqueo pesimista: evita que dos salidas simultáneas descuenten sobre la misma lectura (RNF-02). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Producto p where p.id = :id and p.activo = true")
    Optional<Producto> findActivoByIdForUpdate(@Param("id") Long id);

    @Query("select p from Producto p where p.activo = true and p.cantidad <= p.stockMinimo "
            + "order by p.cantidad asc, p.nombre asc")
    List<Producto> findStockBajo();

    /** Productos dados de baja dentro de un rango de fechas (para el reporte de eliminados). */
    List<Producto> findByActivoFalseAndFechaBajaGreaterThanEqualAndFechaBajaLessThanOrderByFechaBajaDesc(
            java.time.LocalDateTime desde, java.time.LocalDateTime hasta);
}
