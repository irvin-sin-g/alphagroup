package mx.alphagroup.inventario.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Cita de fisioterapia o maderoterapia. Los campos comunes aplican a ambos servicios y los
 * campos específicos se llenan según el servicio elegido. Una cita puede pertenecer a un
 * usuario registrado (USUARIO) o a un cliente sin cuenta (usuario null, alta desde recepción).
 */
@Entity
@Table(name = "citas")
public class Cita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ServicioCita servicio;

    @Column(nullable = false)
    private LocalDateTime fechaHora;

    @Column(nullable = false, length = 120)
    private String nombreCompleto;

    @Column(nullable = false, length = 30)
    private String telefono;

    @Column(length = 500)
    private String observaciones;

    /** ID y datos snapshot de la cuenta central de Irvin; sin entidad Usuario local. */
    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "usuario_correo", length = 150)
    private String usuarioCorreo;

    @Column(name = "usuario_nombre", length = 120)
    private String usuarioNombre;

    /* ---------- Fisioterapia ---------- */
    @Column(length = 120)
    private String zonaAfectada;

    @Column(length = 500)
    private String motivoConsulta;

    private Integer nivelDolor;

    @Column(length = 500)
    private String cirugiasLesiones;

    /* ---------- Maderoterapia ---------- */
    @Column(length = 120)
    private String zonaTrabajar;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ObjetivoMaderoterapia objetivo;

    @Column(length = 500)
    private String condicionesMedicas;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoCita estado = EstadoCita.PENDIENTE;

    @Column(nullable = false)
    private LocalDateTime creadaEn = LocalDateTime.now();

    protected Cita() { }

    public Cita(ServicioCita servicio, LocalDateTime fechaHora, String nombreCompleto,
                String telefono, String observaciones, Long usuarioId, String usuarioCorreo, String usuarioNombre) {
        this.servicio = servicio;
        this.fechaHora = fechaHora;
        this.nombreCompleto = nombreCompleto;
        this.telefono = telefono;
        this.observaciones = observaciones;
        this.usuarioId = usuarioId;
        this.usuarioCorreo = usuarioCorreo;
        this.usuarioNombre = usuarioNombre;
    }

    public Long getId() { return id; }
    public ServicioCita getServicio() { return servicio; }
    public LocalDateTime getFechaHora() { return fechaHora; }
    public String getNombreCompleto() { return nombreCompleto; }
    public String getTelefono() { return telefono; }
    public String getObservaciones() { return observaciones; }
    public Long getUsuarioId() { return usuarioId; }
    public String getUsuarioCorreo() { return usuarioCorreo; }
    public String getUsuarioNombre() { return usuarioNombre; }
    public String getZonaAfectada() { return zonaAfectada; }
    public void setZonaAfectada(String zonaAfectada) { this.zonaAfectada = zonaAfectada; }
    public String getMotivoConsulta() { return motivoConsulta; }
    public void setMotivoConsulta(String motivoConsulta) { this.motivoConsulta = motivoConsulta; }
    public Integer getNivelDolor() { return nivelDolor; }
    public void setNivelDolor(Integer nivelDolor) { this.nivelDolor = nivelDolor; }
    public String getCirugiasLesiones() { return cirugiasLesiones; }
    public void setCirugiasLesiones(String cirugiasLesiones) { this.cirugiasLesiones = cirugiasLesiones; }
    public String getZonaTrabajar() { return zonaTrabajar; }
    public void setZonaTrabajar(String zonaTrabajar) { this.zonaTrabajar = zonaTrabajar; }
    public ObjetivoMaderoterapia getObjetivo() { return objetivo; }
    public void setObjetivo(ObjetivoMaderoterapia objetivo) { this.objetivo = objetivo; }
    public String getCondicionesMedicas() { return condicionesMedicas; }
    public void setCondicionesMedicas(String condicionesMedicas) { this.condicionesMedicas = condicionesMedicas; }
    public EstadoCita getEstado() { return estado; }
    public void setEstado(EstadoCita estado) { this.estado = estado; }
    public LocalDateTime getCreadaEn() { return creadaEn; }
}
