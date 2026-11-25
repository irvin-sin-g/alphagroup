package alpha.sistemaweb.model;

import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.Basic;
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
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "instructores")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Instructor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
        nullable = false,
        length = 100
    )
    private String nombre;

    @Column(
        nullable = false,
        length = 100
    )
    private String apellidos;

    @Column(length = 30)
    private String telefono;

    @Column(length = 100)
    private String correo;

    @ElementCollection(
        fetch = FetchType.EAGER
    )
    @CollectionTable(
        name = "instructor_especialidades",
        joinColumns = @JoinColumn(
            name = "instructor_id"
        )
    )
    @Enumerated(EnumType.STRING)
    @Column(
        name = "tipo_servicio",
        nullable = false,
        length = 20
    )
    @Builder.Default
    private Set<TipoServicioReserva> especialidades =
            new HashSet<>();

    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(columnDefinition = "LONGBLOB")
    private byte[] foto;

    @Column(
        name = "foto_tipo_contenido",
        length = 100
    )
    private String fotoTipoContenido;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
}