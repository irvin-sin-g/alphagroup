package alpha.sistemaweb.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
    name = "inscripciones_grupo",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_cliente_grupo",
            columnNames = {
                "cliente_id",
                "grupo_id"
            }
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InscripcionGrupo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(
        fetch = FetchType.LAZY,
        optional = false
    )
    @JoinColumn(
        name = "cliente_id",
        nullable = false
    )
    private Cliente cliente;

    @ManyToOne(
        fetch = FetchType.LAZY,
        optional = false
    )
    @JoinColumn(
        name = "grupo_id",
        nullable = false
    )
    private GrupoClase grupo;

    @Column(
        name = "fecha_inscripcion",
        nullable = false
    )
    private LocalDateTime fechaInscripcion;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
}