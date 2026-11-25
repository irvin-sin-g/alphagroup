package mx.alphagroup.inventario.repository;

import mx.alphagroup.inventario.dto.ResumenMovimiento;
import mx.alphagroup.inventario.dto.SalidaPorMotivo;
import mx.alphagroup.inventario.entity.MovimientoInventario;
import mx.alphagroup.inventario.entity.TipoMovimiento;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MovimientoRepository extends JpaRepository<MovimientoInventario, Long> {

    /** Indica si el producto tiene movimientos registrados (protege el borrado físico). */
    boolean existsByProductoId(Long productoId);

    @Query("select new mx.alphagroup.inventario.dto.ResumenMovimiento(p.id, p.nombre, m.tipo, sum(m.cantidad)) "
            + "from MovimientoInventario m join m.producto p "
            + "where m.fecha >= :desde and m.fecha < :hasta and m.tipo in (:tipos) "
            + "group by p.id, p.nombre, m.tipo")
    List<ResumenMovimiento> resumenSalidas(@Param("desde") LocalDateTime desde,
                                           @Param("hasta") LocalDateTime hasta,
                                           @Param("tipos") Collection<TipoMovimiento> tipos);

    /** Desglose de mermas por producto y motivo (daño, caducidad, otro…) dentro del rango. */
    @Query("select new mx.alphagroup.inventario.dto.SalidaPorMotivo(p.id, p.nombre, m.motivo, sum(m.cantidad)) "
            + "from MovimientoInventario m join m.producto p "
            + "where m.fecha >= :desde and m.fecha < :hasta and m.tipo in (:tipos) "
            + "group by p.id, p.nombre, m.motivo "
            + "order by sum(m.cantidad) desc")
    List<SalidaPorMotivo> resumenMermaPorMotivo(@Param("desde") LocalDateTime desde,
                                                @Param("hasta") LocalDateTime hasta,
                                                @Param("tipos") Collection<TipoMovimiento> tipos);
}
