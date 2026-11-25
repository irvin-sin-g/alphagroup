package mx.alphagroup.inventario.dto;

import mx.alphagroup.inventario.entity.Producto;
import java.time.LocalDateTime;

/** Producto eliminado (baja lógica) con su motivo: DANADO o EXTRAVIADO, para el reporte. */
public record ProductoEliminado(Long id, String nombre, String categoria, String motivoBaja,
                                LocalDateTime fechaBaja, Integer cantidadAlEliminar) {

    public static ProductoEliminado from(Producto p) {
        return new ProductoEliminado(p.getId(), p.getNombre(),
                p.getCategoria() != null ? p.getCategoria().getNombre() : null,
                p.getMotivoBaja(), p.getFechaBaja(), p.getCantidad());
    }
}
