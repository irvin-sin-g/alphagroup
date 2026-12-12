package alpha.sistemaweb.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "cliente_membresias")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClienteMembresia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "membresia_id", nullable = false)
    private Membresia membresia;

    @Column(nullable = false)
    private LocalDate fechaInicio;

    @Column(nullable = false)
    private LocalDate fechaFin;

    // Los registros hist?ricos y los accesos incluidos en planes de clases usan d?as completos.
    @Column(name = "hora_vigencia")
    private LocalTime horaVigencia;

    @Column(name = "fecha_registro")
    private LocalDateTime fechaRegistro;

    public LocalDateTime inicioVigencia() {
        return horaVigencia == null ? fechaInicio.atStartOfDay() : fechaInicio.atTime(horaVigencia);
    }

    public LocalDateTime finVigencia() {
        return horaVigencia == null ? fechaFin.plusDays(1).atStartOfDay() : fechaFin.atTime(horaVigencia);
    }

    public String estadoEn(LocalDateTime momento) {
        if (momento.isBefore(inicioVigencia())) return "PENDIENTE";
        return momento.isBefore(finVigencia()) ? "VIGENTE" : "VENCIDA";
    }

    @Column(nullable = false)
    private double precioPagado;

    @Column(nullable = false)
    @Builder.Default
    private boolean activo = true;
}