package alpha.sistemaweb.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "planes_reserva")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlanReserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(
        name = "tipo_servicio",
        nullable = false,
        length = 20
    )
    private TipoServicioReserva tipoServicio;

    @Column(
        nullable = false,
        length = 100
    )
    private String nombre;

    @Column(
        name = "duracion_dias",
        nullable = false
    )
    private int duracionDias;

    /*
     * NULL = clases ilimitadas
     */
    @Column(name = "cantidad_clases")
    private Integer cantidadClases;

    /*
     * NULL = sin restricción semanal
     */
    @Column(name = "max_clases_semana")
    private Integer maxClasesSemana;

    @Column(
        name = "incluye_gym",
        nullable = false
    )
    @Builder.Default
    private boolean incluyeGym = false;

    @Column(nullable = false)
    private double precio;

    @Column(length = 255)
    private String descripcion;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
}