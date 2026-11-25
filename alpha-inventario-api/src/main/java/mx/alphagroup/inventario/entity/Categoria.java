package mx.alphagroup.inventario.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Categoría del catálogo de productos (RF-01): se crea aparte y se elige al alta/edición de productos. */
@Entity
@Table(name = "categorias", uniqueConstraints = @UniqueConstraint(name = "uk_categoria_nombre", columnNames = "nombre"))
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 60)
    @Column(nullable = false, length = 60)
    private String nombre;

    /** Baja lógica: deja de ofrecerse en los selects pero conserva el histórico. */
    @Column(nullable = false)
    private boolean activa = true;

    /** True = categoría de productos que se venden (captura costo y precio). False = solo control de existencias. */
    @Column(nullable = false)
    private boolean esDeVenta = true;

    /** Texto corto que se muestra junto a la categoría. */
    @Column(length = 120)
    private String descripcion;

    protected Categoria() { }

    public Categoria(String nombre, boolean esDeVenta, String descripcion) {
        this.nombre = nombre;
        this.esDeVenta = esDeVenta;
        this.descripcion = descripcion;
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public boolean isActiva() { return activa; }
    public void setActiva(boolean activa) { this.activa = activa; }
    public boolean isEsDeVenta() { return esDeVenta; }
    public void setEsDeVenta(boolean esDeVenta) { this.esDeVenta = esDeVenta; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
}
