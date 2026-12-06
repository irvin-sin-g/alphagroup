package alpha.sistemaweb.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

/** Writes to the shared inventory within the transaction that persists the sale. */
@Repository
@RequiredArgsConstructor
public class InventarioVenta {

    private static final String CATALOGO = """
            SELECT id, nombre, precio_venta, cantidad
            FROM inventario_productos
            WHERE activo = TRUE AND precio_venta > 0
            """;

    private final JdbcTemplate jdbc;

    public record Articulo(long id, String nombre, BigDecimal precio, int existencia) {}

    public List<Articulo> catalogo() {
        return consultar(CATALOGO + " ORDER BY nombre");
    }

    public Optional<Articulo> buscar(long id) {
        return consultar(CATALOGO + " AND id = ?", id).stream().findFirst();
    }

    public Optional<Articulo> bloquear(long id) {
        return consultar(CATALOGO + " AND id = ? FOR UPDATE", id).stream().findFirst();
    }

    private List<Articulo> consultar(String sql, Object... args) {
        return jdbc.query(sql, (rs, row) -> new Articulo(rs.getLong("id"), rs.getString("nombre"),
                rs.getBigDecimal("precio_venta"), rs.getInt("cantidad")), args);
    }

    public void descontar(Articulo articulo, int unidades, long ventaId, LocalDateTime fecha, String correo) {
        int saldo = articulo.existencia() - unidades;
        jdbc.update("""
                UPDATE inventario_productos SET cantidad = ?, version = COALESCE(version, 0) + 1 WHERE id = ?
                """, saldo, articulo.id());
        jdbc.update("""
                INSERT INTO movimientos_inventario
                    (producto_id, tipo, cantidad, stock_resultante, fecha, usuario_id, usuario_correo, motivo)
                VALUES (?, 'SALIDA_VENTA', ?, ?, ?, (SELECT id FROM usuarios WHERE correo = ?), ?, ?)
                """, articulo.id(), unidades, saldo, fecha, correo, correo, "Venta #" + ventaId);
    }
}
