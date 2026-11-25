package alpha.sistemaweb.model;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "grupos_clase")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GrupoClase {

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

    @ManyToOne(
        fetch = FetchType.LAZY,
        optional = false
    )
    @JoinColumn(
        name = "instructor_id",
        nullable = false
    )
    private Instructor instructor;

    @ElementCollection(
        fetch = FetchType.EAGER
    )
    @CollectionTable(
        name = "grupo_clase_dias",
        joinColumns = @JoinColumn(
            name = "grupo_id"
        )
    )
    @Enumerated(EnumType.STRING)
    @Column(
        name = "dia_semana",
        nullable = false,
        length = 15
    )
    @Builder.Default
    private Set<DayOfWeek> diasSemana =
            new HashSet<>();

    @Column(
        name = "hora_inicio",
        nullable = false
    )
    private LocalTime horaInicio;

    @Column(
        name = "hora_fin",
        nullable = false
    )
    private LocalTime horaFin;

    @Column(
        name = "cupo_maximo",
        nullable = false
    )
    private int cupoMaximo;

    @Column(
        name = "fecha_inicio",
        nullable = false
    )
    private LocalDate fechaInicio;

    @Column(
        name = "fecha_fin",
        nullable = false
    )
    private LocalDate fechaFin;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
}