package mx.alphagroup.inventario.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Registro del módulo de guardería (independiente del inventario): el ingreso de un menor
 * con quién lo entrega y quién lo recogerá; al confirmar el egreso se consigna fecha y hora.
 */
@Entity
@Table(name = "guarderia_registros")
public class RegistroGuarderia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Fecha y hora del ingreso del menor a guardería. */
    @Column(nullable = false)
    private LocalDateTime fechaHoraIngreso;

    @Column(nullable = false, length = 120)
    private String nombreMenor;

    /** Nombre de la persona que lo entrega al ingresar. */
    @Column(nullable = false, length = 120)
    private String nombreEntrega;

    /** Nombre de la persona autorizada para recogerlo. */
    @Column(nullable = false, length = 120)
    private String nombreRecoge;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoGuarderia estado = EstadoGuarderia.EN_GUARDERIA;

    /** Fecha y hora del egreso confirmado (null mientras esté en guardería). */
    private LocalDateTime fechaHoraEgreso;

    protected RegistroGuarderia() { }

    public RegistroGuarderia(LocalDateTime fechaHoraIngreso, String nombreMenor,
                             String nombreEntrega, String nombreRecoge) {
        this.fechaHoraIngreso = fechaHoraIngreso;
        this.nombreMenor = nombreMenor;
        this.nombreEntrega = nombreEntrega;
        this.nombreRecoge = nombreRecoge;
    }

    public Long getId() { return id; }
    public LocalDateTime getFechaHoraIngreso() { return fechaHoraIngreso; }
    public void setFechaHoraIngreso(LocalDateTime fechaHoraIngreso) { this.fechaHoraIngreso = fechaHoraIngreso; }
    public String getNombreMenor() { return nombreMenor; }
    public void setNombreMenor(String nombreMenor) { this.nombreMenor = nombreMenor; }
    public String getNombreEntrega() { return nombreEntrega; }
    public void setNombreEntrega(String nombreEntrega) { this.nombreEntrega = nombreEntrega; }
    public String getNombreRecoge() { return nombreRecoge; }
    public void setNombreRecoge(String nombreRecoge) { this.nombreRecoge = nombreRecoge; }
    public EstadoGuarderia getEstado() { return estado; }
    public void setEstado(EstadoGuarderia estado) { this.estado = estado; }
    public LocalDateTime getFechaHoraEgreso() { return fechaHoraEgreso; }
    public void setFechaHoraEgreso(LocalDateTime fechaHoraEgreso) { this.fechaHoraEgreso = fechaHoraEgreso; }
}
