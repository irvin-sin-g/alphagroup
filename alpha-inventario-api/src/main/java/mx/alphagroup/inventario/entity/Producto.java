package mx.alphagroup.inventario.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "inventario_productos", uniqueConstraints = @UniqueConstraint(name = "uk_inventario_producto_nombre", columnNames = "nombre"))
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nombre;

    /** Categoría de inventario a la que pertenece (Gym, Padel, Barre, Indor, Productos de venta…). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    /** Número de artículos en existencia. */
    @Column(nullable = false)
    private Integer cantidad;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal costoUnitario;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precioVenta;

    /** Nivel mínimo de existencias: al alcanzarlo (o bajar de él) se genera alerta. */
    @Column(nullable = false)
    private Integer stockMinimo;

    /** Baja lógica: se conserva el historial de movimientos. */
    @Column(nullable = false)
    private boolean activo = true;

    /** Motivo de la baja: DANADO o EXTRAVIADO (null si sigue activo). */
    @Column(length = 20)
    private String motivoBaja;

    /** Fecha en que se eliminó el producto (null si sigue activo). */
    private LocalDateTime fechaBaja;

    /** Control de concurrencia optimista (RNF-02). */
    @Version
    private Long version;

    protected Producto() { }

    public Producto(String nombre, Categoria categoria, Integer cantidad, BigDecimal costoUnitario,
                    BigDecimal precioVenta, Integer stockMinimo) {
        this.nombre = nombre;
        this.categoria = categoria;
        this.cantidad = cantidad;
        this.costoUnitario = costoUnitario;
        this.precioVenta = precioVenta;
        this.stockMinimo = stockMinimo;
    }

    /** AGOTADO (existencia 0), BAJO (en o por debajo del mínimo) u OK. */
    public String getEstadoStock() {
        if (cantidad <= 0) return "AGOTADO";
        if (cantidad <= stockMinimo) return "BAJO";
        return "OK";
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
    public BigDecimal getCostoUnitario() { return costoUnitario; }
    public void setCostoUnitario(BigDecimal costoUnitario) { this.costoUnitario = costoUnitario; }
    public BigDecimal getPrecioVenta() { return precioVenta; }
    public void setPrecioVenta(BigDecimal precioVenta) { this.precioVenta = precioVenta; }
    public Integer getStockMinimo() { return stockMinimo; }
    public void setStockMinimo(Integer stockMinimo) { this.stockMinimo = stockMinimo; }
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
    public String getMotivoBaja() { return motivoBaja; }
    public void setMotivoBaja(String motivoBaja) { this.motivoBaja = motivoBaja; }
    public LocalDateTime getFechaBaja() { return fechaBaja; }
    public void setFechaBaja(LocalDateTime fechaBaja) { this.fechaBaja = fechaBaja; }
}
