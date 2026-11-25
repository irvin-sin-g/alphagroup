package mx.alphagroup.inventario.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Bitácora de todo cambio de existencias: base del reporte semanal (RF-13). */
@Entity
@Table(name = "movimientos_inventario")
public class MovimientoInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Producto producto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMovimiento tipo;

    /** Siempre positiva; el signo lo define el tipo. */
    @Column(nullable = false)
    private Integer cantidad;

    @Column(nullable = false)
    private Integer stockResultante;

    @Column(nullable = false)
    private LocalDateTime fecha;

    /** Identidad central que ejecutó el movimiento; la cuenta vive en el backend de Irvin. */
    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "usuario_correo", length = 150)
    private String usuarioCorreo;

    @Column(length = 200)
    private String motivo;

    protected MovimientoInventario() { }

    /** Las salidas manuales (retiros, mermas por daño/caducidad/otro) son movimientos normales. */
    public MovimientoInventario(Producto producto, TipoMovimiento tipo, Integer cantidad, Integer stockResultante,
                                String motivo, Long usuarioId, String usuarioCorreo) {
        this.producto = producto;
        this.tipo = tipo;
        this.cantidad = cantidad;
        this.stockResultante = stockResultante;
        this.motivo = motivo;
        this.usuarioId = usuarioId;
        this.usuarioCorreo = usuarioCorreo;
        this.fecha = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Producto getProducto() { return producto; }
    public TipoMovimiento getTipo() { return tipo; }
    public Integer getCantidad() { return cantidad; }
    public Integer getStockResultante() { return stockResultante; }
    public LocalDateTime getFecha() { return fecha; }
    public Long getUsuarioId() { return usuarioId; }
    public String getUsuarioCorreo() { return usuarioCorreo; }
    public String getMotivo() { return motivo; }
}
