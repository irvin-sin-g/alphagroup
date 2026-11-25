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
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "reservas_padel")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReservaPadel {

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
        name = "cancha_id",
        nullable = false
    )
    private CanchaPadel cancha;

    @Column(nullable = false)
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
        name = "cantidad_palas",
        nullable = false
    )
    private int cantidadPalas;

    @Column(
        name = "paquetes_pelotas",
        nullable = false
    )
    private int paquetesPelotas;

    @Column(
        name = "precio_cancha",
        nullable = false
    )
    private double precioCancha;

    @Column(
        name = "precio_extras",
        nullable = false
    )
    private double precioExtras;

    @Column(nullable = false)
    private double total;

    @Column(
        name = "fecha_registro",
        nullable = false
    )
    private LocalDateTime fechaRegistro;

    @Enumerated(EnumType.STRING)
    @Column(
        nullable = false,
        length = 20
    )
    private EstadoReserva estado;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
}