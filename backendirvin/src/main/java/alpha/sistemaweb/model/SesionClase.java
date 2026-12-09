package alpha.sistemaweb.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import jakarta.persistence.Column;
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
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "sesiones_clase",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_grupo_fecha",
            columnNames = {
                "grupo_id",
                "fecha"
            }
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SesionClase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(
        fetch = FetchType.LAZY,
        optional = false
    )
    @JoinColumn(
        name = "grupo_id",
        nullable = false
    )
    private GrupoClase grupo;

    @ManyToOne(
        fetch = FetchType.LAZY,
        optional = false
    )
    @JoinColumn(
        name = "instructor_id",
        nullable = false
    )
    private Instructor instructor;

    @Column(
        nullable = false
    )
    private LocalDate fecha;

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

    @Enumerated(EnumType.STRING)
    @Column(
        nullable = false,
        length = 20
    )
    @Builder.Default
    private EstadoSesionClase estado =
            EstadoSesionClase.PROGRAMADA;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
    public boolean iniciaDespuesDe(LocalDateTime momento) {
        return fecha.atTime(horaInicio).isAfter(momento);
    }
}