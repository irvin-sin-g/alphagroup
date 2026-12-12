package alpha.sistemaweb.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ClienteMembresia;
import alpha.sistemaweb.model.ClientePlanReserva;
import alpha.sistemaweb.model.ReservaPadel;
import alpha.sistemaweb.model.SesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.model.Venta;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

@Repository
public class ReporteRepository {

    @PersistenceContext
    private EntityManager entityManager;

    /* =====================================================
       VENTAS
    ===================================================== */

    public List<Venta> obtenerVentas(
            LocalDate inicio,
            LocalDate fin) {

        LocalDateTime desde =
                inicio.atStartOfDay();

        LocalDateTime hasta =
                fin.plusDays(1)
                        .atStartOfDay();

        return entityManager
                .createQuery("""
                    SELECT v
                    FROM Venta v
                    WHERE v.fecha >= :desde
                      AND v.fecha < :hasta
                    ORDER BY v.fecha DESC
                    """,
                    Venta.class
                )
                .setParameter(
                    "desde",
                    desde
                )
                .setParameter(
                    "hasta",
                    hasta
                )
                .getResultList();
    }

    public List<Object[]> obtenerMetodosPago(
            LocalDate inicio,
            LocalDate fin) {

        LocalDateTime desde =
                inicio.atStartOfDay();

        LocalDateTime hasta =
                fin.plusDays(1)
                        .atStartOfDay();

        return entityManager
                .createQuery("""
                    SELECT
                        v.metodoPago,
                        COUNT(v),
                        COALESCE(SUM(v.total), 0)
                    FROM Venta v
                    WHERE v.fecha >= :desde
                      AND v.fecha < :hasta
                    GROUP BY v.metodoPago
                    ORDER BY SUM(v.total) DESC
                    """,
                    Object[].class
                )
                .setParameter(
                    "desde",
                    desde
                )
                .setParameter(
                    "hasta",
                    hasta
                )
                .getResultList();
    }

    public List<Object[]> obtenerProductosVendidos(
            LocalDate inicio,
            LocalDate fin) {

        LocalDateTime desde =
                inicio.atStartOfDay();

        LocalDateTime hasta =
                fin.plusDays(1)
                        .atStartOfDay();

        return entityManager
                .createQuery("""
                    SELECT
                        d.nombreProducto,
                        COALESCE(SUM(d.cantidad), 0),
                        COALESCE(SUM(d.subtotal), 0)
                    FROM DetalleVenta d
                    WHERE d.venta.fecha >= :desde
                      AND d.venta.fecha < :hasta
                    GROUP BY d.nombreProducto
                    ORDER BY SUM(d.cantidad) DESC
                    """,
                    Object[].class
                )
                .setParameter(
                    "desde",
                    desde
                )
                .setParameter(
                    "hasta",
                    hasta
                )
                .getResultList();
    }

    public long contarProductosVendidos(
            LocalDate inicio,
            LocalDate fin) {

        LocalDateTime desde =
                inicio.atStartOfDay();

        LocalDateTime hasta =
                fin.plusDays(1)
                        .atStartOfDay();

        Number resultado =
                entityManager
                        .createQuery("""
                            SELECT
                                COALESCE(
                                    SUM(d.cantidad),
                                    0
                                )
                            FROM DetalleVenta d
                            WHERE d.venta.fecha >= :desde
                              AND d.venta.fecha < :hasta
                            """,
                            Number.class
                        )
                        .setParameter(
                            "desde",
                            desde
                        )
                        .setParameter(
                            "hasta",
                            hasta
                        )
                        .getSingleResult();

        return resultado.longValue();
    }

    public long contarProductosVenta(
            Long ventaId) {

        Number resultado =
                entityManager
                        .createQuery("""
                            SELECT
                                COALESCE(
                                    SUM(d.cantidad),
                                    0
                                )
                            FROM DetalleVenta d
                            WHERE d.venta.id = :ventaId
                            """,
                            Number.class
                        )
                        .setParameter(
                            "ventaId",
                            ventaId
                        )
                        .getSingleResult();

        return resultado.longValue();
    }

    /* =====================================================
       MEMBRESÍAS GYM
    ===================================================== */

    public List<ClienteMembresia>
            obtenerContratacionesMembresia(
                    LocalDate inicio,
                    LocalDate fin) {

        return entityManager
                .createQuery("""
                    SELECT cm
                    FROM ClienteMembresia cm
                    JOIN FETCH cm.cliente
                    JOIN FETCH cm.membresia
                    WHERE cm.activo = true
                      AND cm.fechaInicio BETWEEN :inicio AND :fin
                      AND cm.membresia.nombre <> :incluida
                    ORDER BY cm.fechaInicio DESC
                    """,
                    ClienteMembresia.class
                )
                .setParameter(
                    "inicio",
                    inicio
                )
                .setParameter(
                    "fin",
                    fin
                )
                .setParameter(
                    "incluida",
                    "Acceso Gym incluido en servicio"
                )
                .getResultList();
    }

    public List<Object[]> obtenerPlanesMembresia(
            LocalDate inicio,
            LocalDate fin) {

        return entityManager
                .createQuery("""
                    SELECT
                        cm.membresia.nombre,
                        COUNT(cm),
                        COALESCE(
                            SUM(cm.precioPagado),
                            0
                        )
                    FROM ClienteMembresia cm
                    WHERE cm.activo = true
                      AND cm.fechaInicio BETWEEN :inicio AND :fin
                      AND cm.membresia.nombre <> :incluida
                    GROUP BY cm.membresia.nombre
                    ORDER BY COUNT(cm) DESC
                    """,
                    Object[].class
                )
                .setParameter(
                    "inicio",
                    inicio
                )
                .setParameter(
                    "fin",
                    fin
                )
                .setParameter(
                    "incluida",
                    "Acceso Gym incluido en servicio"
                )
                .getResultList();
    }

    public long contarMembresiasVigentes(
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT COUNT(cm)
                    FROM ClienteMembresia cm
                    WHERE cm.activo = true
                      AND (cm.fechaInicio < :fecha OR
                           (cm.fechaInicio = :fecha AND (cm.horaVigencia IS NULL OR cm.horaVigencia <= :hora)))
                      AND cm.fechaFin >= :fecha
                      AND (cm.fechaFin > :fecha OR cm.horaVigencia IS NULL OR cm.horaVigencia > :hora)
                    """,
                    Long.class
                )
                .setParameter("hora", horaCorte(fecha))
                .setParameter(
                    "fecha",
                    fecha
                )
                .getSingleResult();
    }

    public long contarMembresiasPorVencer(
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT COUNT(cm)
                    FROM ClienteMembresia cm
                    WHERE cm.activo = true
                      AND cm.fechaFin BETWEEN :fecha AND :limite
                      AND (cm.fechaFin > :fecha OR cm.horaVigencia IS NULL OR cm.horaVigencia > :hora)
                    """,
                    Long.class
                )
                .setParameter("hora", horaCorte(fecha))
                .setParameter(
                    "fecha",
                    fecha
                )
                .setParameter(
                    "limite",
                    fecha.plusDays(7)
                )
                .getSingleResult();
    }

    public long contarMembresiasVencidas(
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT COUNT(cm)
                    FROM ClienteMembresia cm
                    WHERE cm.activo = true
                      AND (cm.fechaFin < :fecha OR (cm.fechaFin = :fecha AND cm.horaVigencia <= :hora))
                    """,
                    Long.class
                )
                .setParameter("hora", horaCorte(fecha))
                .setParameter(
                    "fecha",
                    fecha
                )
                .getSingleResult();
    }

    public long contarGymDirecto(
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT
                        COUNT(
                            DISTINCT cm.cliente.id
                        )
                    FROM ClienteMembresia cm
                    WHERE cm.activo = true
                      AND (cm.fechaInicio < :fecha OR
                           (cm.fechaInicio = :fecha AND (cm.horaVigencia IS NULL OR cm.horaVigencia <= :hora)))
                      AND cm.fechaFin >= :fecha
                      AND (cm.fechaFin > :fecha OR cm.horaVigencia IS NULL OR cm.horaVigencia > :hora)
                      AND cm.membresia.nombre <> :incluida
                    """,
                    Long.class
                )
                .setParameter("hora", horaCorte(fecha))
                .setParameter(
                    "fecha",
                    fecha
                )
                .setParameter(
                    "incluida",
                    "Acceso Gym incluido en servicio"
                )
                .getSingleResult();
    }

    public long contarGymIncluido(
            TipoServicioReserva tipo,
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT
                        COUNT(
                            DISTINCT cp.cliente.id
                        )
                    FROM ClientePlanReserva cp
                    WHERE cp.activo = true
                      AND cp.plan.tipoServicio = :tipo
                      AND cp.plan.incluyeGym = true
                      AND cp.fechaInicio <= :fecha
                      AND cp.fechaFin >= :fecha
                    """,
                    Long.class
                )
                .setParameter(
                    "tipo",
                    tipo
                )
                .setParameter(
                    "fecha",
                    fecha
                )
                .getSingleResult();
    }

    /* =====================================================
       PLANES INDOOR / BARRE
    ===================================================== */

    public List<ClientePlanReserva>
            obtenerPlanesClases(
                    LocalDate inicio,
                    LocalDate fin) {

        return entityManager
                .createQuery("""
                    SELECT cp
                    FROM ClientePlanReserva cp
                    JOIN FETCH cp.plan
                    JOIN FETCH cp.cliente
                    WHERE cp.activo = true
                      AND cp.fechaInicio BETWEEN :inicio AND :fin
                    ORDER BY cp.fechaInicio DESC
                    """,
                    ClientePlanReserva.class
                )
                .setParameter(
                    "inicio",
                    inicio
                )
                .setParameter(
                    "fin",
                    fin
                )
                .getResultList();
    }

    /* =====================================================
       CLASES
    ===================================================== */

    public List<SesionClase> obtenerSesiones(
            LocalDate inicio,
            LocalDate fin,
            TipoServicioReserva tipo) {

        String jpql = """
            SELECT DISTINCT s
            FROM SesionClase s
            JOIN FETCH s.grupo g
            JOIN FETCH s.instructor i
            WHERE s.activo = true
              AND s.fecha BETWEEN :inicio AND :fin
            """;

        if (tipo != null) {

            jpql += """
                AND g.tipoServicio = :tipo
                """;
        }

        jpql += """
            ORDER BY s.fecha DESC, s.horaInicio DESC
            """;

        var query =
                entityManager
                        .createQuery(
                            jpql,
                            SesionClase.class
                        )
                        .setParameter(
                            "inicio",
                            inicio
                        )
                        .setParameter(
                            "fin",
                            fin
                        );

        if (tipo != null) {

            query.setParameter(
                    "tipo",
                    tipo
            );
        }

        return query.getResultList();
    }

    public long contarReservasSesion(
            Long sesionId) {

        return entityManager
                .createQuery("""
                    SELECT COUNT(r)
                    FROM ReservaClase r
                    WHERE r.activo = true
                      AND r.estado =
                          alpha.sistemaweb.model.EstadoReserva.RESERVADA
                      AND r.sesion.id = :sesionId
                    """,
                    Long.class
                )
                .setParameter(
                    "sesionId",
                    sesionId
                )
                .getSingleResult();
    }

    public long contarClientesClases(
            LocalDate inicio,
            LocalDate fin,
            TipoServicioReserva tipo) {

        String jpql = """
            SELECT
                COUNT(
                    DISTINCT r.cliente.id
                )
            FROM ReservaClase r
            WHERE r.activo = true
              AND r.estado =
                  alpha.sistemaweb.model.EstadoReserva.RESERVADA
              AND r.sesion.activo = true
              AND r.sesion.estado =
                  alpha.sistemaweb.model.EstadoSesionClase.PROGRAMADA
              AND r.sesion.fecha BETWEEN :inicio AND :fin
            """;

        if (tipo != null) {

            jpql += """
                AND r.sesion.grupo.tipoServicio = :tipo
                """;
        }

        var query =
                entityManager
                        .createQuery(
                            jpql,
                            Long.class
                        )
                        .setParameter(
                            "inicio",
                            inicio
                        )
                        .setParameter(
                            "fin",
                            fin
                        );

        if (tipo != null) {

            query.setParameter(
                    "tipo",
                    tipo
            );
        }

        return query.getSingleResult();
    }

    /* =====================================================
       PÁDEL
    ===================================================== */

    public List<ReservaPadel> obtenerReservasPadel(
            LocalDate inicio,
            LocalDate fin) {

        return entityManager
                .createQuery("""
                    SELECT r
                    FROM ReservaPadel r
                    JOIN FETCH r.cliente
                    JOIN FETCH r.cancha
                    WHERE r.activo = true
                      AND r.fecha BETWEEN :inicio AND :fin
                    ORDER BY r.fecha DESC, r.horaInicio DESC
                    """,
                    ReservaPadel.class
                )
                .setParameter(
                    "inicio",
                    inicio
                )
                .setParameter(
                    "fin",
                    fin
                )
                .getResultList();
    }

    /* =====================================================
       CLIENTES
    ===================================================== */

    public List<Cliente> obtenerClientesActivos() {

        return entityManager
                .createQuery("""
                    SELECT c
                    FROM Cliente c
                    WHERE c.activo = true
                    ORDER BY c.nombre, c.apellidos
                    """,
                    Cliente.class
                )
                .getResultList();
    }

    public List<Long> obtenerClientesGym(
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT DISTINCT cm.cliente.id
                    FROM ClienteMembresia cm
                    WHERE cm.activo = true
                      AND (cm.fechaInicio < :fecha OR
                           (cm.fechaInicio = :fecha AND (cm.horaVigencia IS NULL OR cm.horaVigencia <= :hora)))
                      AND cm.fechaFin >= :fecha
                      AND (cm.fechaFin > :fecha OR cm.horaVigencia IS NULL OR cm.horaVigencia > :hora)
                    """,
                    Long.class
                )
                .setParameter("hora", horaCorte(fecha))
                .setParameter(
                    "fecha",
                    fecha
                )
                .getResultList();
    }

    public List<Long> obtenerClientesServicio(
            TipoServicioReserva tipo,
            LocalDate fecha) {

        return entityManager
                .createQuery("""
                    SELECT DISTINCT cp.cliente.id
                    FROM ClientePlanReserva cp
                    WHERE cp.activo = true
                      AND cp.plan.tipoServicio = :tipo
                      AND cp.fechaInicio <= :fecha
                      AND cp.fechaFin >= :fecha
                    """,
                    Long.class
                )
                .setParameter(
                    "tipo",
                    tipo
                )
                .setParameter(
                    "fecha",
                    fecha
                )
                .getResultList();
    }
    private LocalTime horaCorte(LocalDate fecha) {
        return fecha.equals(LocalDate.now()) ? LocalTime.now() : LocalTime.of(23, 59, 59, 999999999);
    }
}