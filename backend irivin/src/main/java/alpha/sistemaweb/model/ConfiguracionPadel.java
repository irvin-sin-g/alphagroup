package alpha.sistemaweb.model;

import java.time.LocalTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "configuracion_padel")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConfiguracionPadel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
        name = "tarifa_dia",
        nullable = false
    )
    private double tarifaDia;

    @Column(
        name = "tarifa_noche",
        nullable = false
    )
    private double tarifaNoche;

    @Column(
        name = "precio_pala",
        nullable = false
    )
    private double precioPala;

    @Column(
        name = "precio_paquete_pelotas",
        nullable = false
    )
    private double precioPaquetePelotas;

    @Column(
        name = "hora_apertura",
        nullable = false
    )
    private LocalTime horaApertura;

    @Column(
        name = "hora_cambio_tarifa",
        nullable = false
    )
    private LocalTime horaCambioTarifa;

    @Column(
        name = "hora_cierre",
        nullable = false
    )
    private LocalTime horaCierre;
}