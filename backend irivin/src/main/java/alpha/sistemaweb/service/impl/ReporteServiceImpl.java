package alpha.sistemaweb.service.impl;

import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ReporteClientesResponse;
import alpha.sistemaweb.dto.ReporteClasesResponse;
import alpha.sistemaweb.dto.ReporteMembresiasResponse;
import alpha.sistemaweb.dto.ReportePadelResponse;
import alpha.sistemaweb.dto.ReporteResumenResponse;
import alpha.sistemaweb.dto.ReporteVentasResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ClienteMembresia;
import alpha.sistemaweb.model.ClientePlanReserva;
import alpha.sistemaweb.model.EstadoReserva;
import alpha.sistemaweb.model.EstadoSesionClase;
import alpha.sistemaweb.model.ReservaPadel;
import alpha.sistemaweb.model.SesionClase;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.model.Venta;
import alpha.sistemaweb.repository.ReporteRepository;
import alpha.sistemaweb.service.ReporteService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReporteServiceImpl
        implements ReporteService {

    private final ReporteRepository repository;

    /* =====================================================
       VALIDACIÓN
    ===================================================== */

    private void validarPeriodo(
            LocalDate inicio,
            LocalDate fin) {

        if (inicio == null
                || fin == null) {

            throw new RuntimeException(
                    "El periodo es obligatorio");
        }

        if (inicio.isAfter(fin)) {

            throw new RuntimeException(
                    "La fecha inicial no puede ser posterior a la fecha final");
        }
    }

    /* =====================================================
       RESUMEN
    ===================================================== */

    @Override
    public ReporteResumenResponse resumen(
            LocalDate inicio,
            LocalDate fin) {

        validarPeriodo(
                inicio,
                fin);

        List<Venta> ventas =
                repository.obtenerVentas(
                        inicio,
                        fin);

        List<ClienteMembresia> membresias =
                repository.obtenerContratacionesMembresia(
                        inicio,
                        fin);

        List<ClientePlanReserva> planes =
                repository.obtenerPlanesClases(
                        inicio,
                        fin);

        List<ReservaPadel> padel =
                repository.obtenerReservasPadel(
                        inicio,
                        fin);

        List<SesionClase> sesiones =
                repository.obtenerSesiones(
                        inicio,
                        fin,
                        null);

        double ingresosVentas =
                ventas.stream()
                        .mapToDouble(
                                Venta::getTotal)
                        .sum();

        double ingresosMembresias =
                membresias.stream()
                        .mapToDouble(
                                ClienteMembresia::getPrecioPagado)
                        .sum();

        double ingresosPlanes =
                planes.stream()
                        .mapToDouble(
                                ClientePlanReserva::getPrecioPagado)
                        .sum();

        double ingresosPadel =
                padel.stream()
                        .filter(
                                reserva ->
                                    reserva.getEstado()
                                    == EstadoReserva.RESERVADA)
                        .mapToDouble(
                                ReservaPadel::getTotal)
                        .sum();

        long clasesReservadas =
                sesiones.stream()
                        .filter(
                                sesion ->
                                    sesion.getEstado()
                                    == EstadoSesionClase.PROGRAMADA)
                        .mapToLong(
                                sesion ->
                                    repository
                                        .contarReservasSesion(
                                            sesion.getId())
                        )
                        .sum();

        long indoor =
                sesiones.stream()
                        .filter(
                                sesion ->
                                    sesion.getGrupo()
                                        .getTipoServicio()
                                    == TipoServicioReserva.INDOOR)
                        .mapToLong(
                                sesion ->
                                    repository
                                        .contarReservasSesion(
                                            sesion.getId())
                        )
                        .sum();

        long barre =
                sesiones.stream()
                        .filter(
                                sesion ->
                                    sesion.getGrupo()
                                        .getTipoServicio()
                                    == TipoServicioReserva.BARRE)
                        .mapToLong(
                                sesion ->
                                    repository
                                        .contarReservasSesion(
                                            sesion.getId())
                        )
                        .sum();

        long reservasPadel =
                padel.stream()
                        .filter(
                                reserva ->
                                    reserva.getEstado()
                                    == EstadoReserva.RESERVADA)
                        .count();

        List<ReporteResumenResponse.MetodoPagoResumen>
            metodosPago =
                repository
                    .obtenerMetodosPago(
                        inicio,
                        fin)
                    .stream()
                    .map(
                        fila ->
                            ReporteResumenResponse
                                .MetodoPagoResumen
                                .builder()
                                .metodo(
                                    String.valueOf(
                                        fila[0]))
                                .operaciones(
                                    numero(
                                        fila[1])
                                    .longValue())
                                .total(
                                    numero(
                                        fila[2])
                                    .doubleValue())
                                .build()
                    )
                    .toList();

        List<ReporteResumenResponse.ActividadResumen>
            actividad =
                List.of(
                    actividad(
                        "Gym",
                        membresias.size()
                    ),
                    actividad(
                        "Indoor",
                        indoor
                    ),
                    actividad(
                        "Barre",
                        barre
                    ),
                    actividad(
                        "Pádel",
                        reservasPadel
                    )
                );

        return ReporteResumenResponse.builder()
                .ingresosTotales(
                    ingresosVentas
                    + ingresosMembresias
                    + ingresosPlanes
                    + ingresosPadel)
                .ingresosVentas(
                    ingresosVentas)
                .ingresosMembresias(
                    ingresosMembresias)
                .ingresosPlanesClases(
                    ingresosPlanes)
                .ingresosPadel(
                    ingresosPadel)
                .ventas(
                    ventas.size())
                .membresiasContratadas(
                    membresias.size())
                .planesClasesContratados(
                    planes.size())
                .clasesReservadas(
                    clasesReservadas)
                .reservasPadel(
                    reservasPadel)
                .clientesActivos(
                    repository
                        .obtenerClientesActivos()
                        .size())
                .metodosPago(
                    metodosPago)
                .actividadServicios(
                    actividad)
                .build();
    }

    private ReporteResumenResponse.ActividadResumen
            actividad(
                    String servicio,
                    long cantidad) {

        return ReporteResumenResponse
                .ActividadResumen
                .builder()
                .servicio(
                    servicio)
                .cantidad(
                    cantidad)
                .build();
    }

    /* =====================================================
       VENTAS
    ===================================================== */

    @Override
    public ReporteVentasResponse ventas(
            LocalDate inicio,
            LocalDate fin) {

        validarPeriodo(
                inicio,
                fin);

        List<Venta> ventas =
                repository.obtenerVentas(
                        inicio,
                        fin);

        double ingresos =
                ventas.stream()
                        .mapToDouble(
                                Venta::getTotal)
                        .sum();

        List<ReporteVentasResponse.MetodoPago>
            metodos =
                repository
                    .obtenerMetodosPago(
                        inicio,
                        fin)
                    .stream()
                    .map(
                        fila ->
                            ReporteVentasResponse
                                .MetodoPago
                                .builder()
                                .metodo(
                                    String.valueOf(
                                        fila[0]))
                                .operaciones(
                                    numero(
                                        fila[1])
                                    .longValue())
                                .total(
                                    numero(
                                        fila[2])
                                    .doubleValue())
                                .build()
                    )
                    .toList();

        List<ReporteVentasResponse.Producto>
            productos =
                repository
                    .obtenerProductosVendidos(
                        inicio,
                        fin)
                    .stream()
                    .map(
                        fila ->
                            ReporteVentasResponse
                                .Producto
                                .builder()
                                .nombre(
                                    String.valueOf(
                                        fila[0]))
                                .cantidad(
                                    numero(
                                        fila[1])
                                    .longValue())
                                .ingresos(
                                    numero(
                                        fila[2])
                                    .doubleValue())
                                .build()
                    )
                    .toList();

        List<ReporteVentasResponse.Venta>
            detalle =
                ventas.stream()
                    .map(
                        venta ->
                            ReporteVentasResponse
                                .Venta
                                .builder()
                                .id(
                                    venta.getId())
                                .fecha(
                                    venta.getFecha())
                                .metodoPago(
                                    String.valueOf(
                                        venta.getMetodoPago()))
                                .cantidadProductos(
                                    repository
                                        .contarProductosVenta(
                                            venta.getId()))
                                .total(
                                    venta.getTotal())
                                .build()
                    )
                    .toList();

        return ReporteVentasResponse.builder()
                .ingresos(
                    ingresos)
                .ventasRealizadas(
                    ventas.size())
                .ticketPromedio(
                    ventas.isEmpty()
                        ? 0
                        : ingresos
                            / ventas.size())
                .productosVendidos(
                    repository
                        .contarProductosVendidos(
                            inicio,
                            fin))
                .metodosPago(
                    metodos)
                .productos(
                    productos)
                .detalle(
                    detalle)
                .build();
    }

    /* =====================================================
       MEMBRESÍAS
    ===================================================== */

    @Override
    public ReporteMembresiasResponse membresias(
            LocalDate inicio,
            LocalDate fin) {

        validarPeriodo(
                inicio,
                fin);

        List<ClienteMembresia> registros =
                repository
                        .obtenerContratacionesMembresia(
                                inicio,
                                fin);

        double ingresos =
                registros.stream()
                        .mapToDouble(
                                ClienteMembresia::getPrecioPagado)
                        .sum();

        List<ReporteMembresiasResponse.Plan>
            planes =
                repository
                    .obtenerPlanesMembresia(
                        inicio,
                        fin)
                    .stream()
                    .map(
                        fila ->
                            ReporteMembresiasResponse
                                .Plan
                                .builder()
                                .nombre(
                                    String.valueOf(
                                        fila[0]))
                                .contrataciones(
                                    numero(
                                        fila[1])
                                    .longValue())
                                .ingresos(
                                    numero(
                                        fila[2])
                                    .doubleValue())
                                .build()
                    )
                    .toList();

        List<ReporteMembresiasResponse.OrigenGym>
            origenGym =
                List.of(
                    ReporteMembresiasResponse
                        .OrigenGym
                        .builder()
                        .origen(
                            "Membresía Gym")
                        .clientes(
                            repository
                                .contarGymDirecto(
                                    fin))
                        .build(),

                    ReporteMembresiasResponse
                        .OrigenGym
                        .builder()
                        .origen(
                            "Incluido con Indoor")
                        .clientes(
                            repository
                                .contarGymIncluido(
                                    TipoServicioReserva.INDOOR,
                                    fin))
                        .build(),

                    ReporteMembresiasResponse
                        .OrigenGym
                        .builder()
                        .origen(
                            "Incluido con Barre")
                        .clientes(
                            repository
                                .contarGymIncluido(
                                    TipoServicioReserva.BARRE,
                                    fin))
                        .build()
                );

        List<ReporteMembresiasResponse.Contratacion>
            detalle =
                registros.stream()
                    .map(
                        registro -> {

                            String estado;

                            if (fin.isBefore(
                                    registro.getFechaInicio())) {

                                estado =
                                        "PENDIENTE";

                            } else if (fin.isAfter(
                                    registro.getFechaFin())) {

                                estado =
                                        "VENCIDA";

                            } else {

                                estado =
                                        "VIGENTE";
                            }

                            return ReporteMembresiasResponse
                                    .Contratacion
                                    .builder()
                                    .id(
                                        registro.getId())
                                    .cliente(
                                        registro
                                            .getCliente()
                                            .getNombre()
                                        + " "
                                        + registro
                                            .getCliente()
                                            .getApellidos())
                                    .membresia(
                                        registro
                                            .getMembresia()
                                            .getNombre())
                                    .fechaInicio(
                                        registro.getFechaInicio())
                                    .fechaFin(
                                        registro.getFechaFin())
                                    .precioPagado(
                                        registro.getPrecioPagado())
                                    .estado(
                                        estado)
                                    .build();
                        }
                    )
                    .toList();

        return ReporteMembresiasResponse.builder()
                .contratadas(
                    registros.size())
                .ingresos(
                    ingresos)
                .vigentes(
                    repository
                        .contarMembresiasVigentes(
                            fin))
                .porVencer(
                    repository
                        .contarMembresiasPorVencer(
                            fin))
                .vencidas(
                    repository
                        .contarMembresiasVencidas(
                            fin))
                .planes(
                    planes)
                .origenGym(
                    origenGym)
                .detalle(
                    detalle)
                .build();
    }

    /* =====================================================
       CLASES
    ===================================================== */

    @Override
    public ReporteClasesResponse clases(
            LocalDate inicio,
            LocalDate fin,
            TipoServicioReserva tipo) {

        validarPeriodo(
                inicio,
                fin);

        List<SesionClase> sesiones =
                repository.obtenerSesiones(
                        inicio,
                        fin,
                        tipo);

        long programadas =
                sesiones.stream()
                        .filter(
                                sesion ->
                                    sesion.getEstado()
                                    == EstadoSesionClase.PROGRAMADA)
                        .count();

        long canceladas =
                sesiones.stream()
                        .filter(
                                sesion ->
                                    sesion.getEstado()
                                    == EstadoSesionClase.CANCELADA)
                        .count();

        long reservaciones = 0;

        long capacidad = 0;

        Map<Long, GrupoAcumulado>
            grupos =
                new LinkedHashMap<>();

        Map<Long, InstructorAcumulado>
            instructores =
                new LinkedHashMap<>();

        List<ReporteClasesResponse.Sesion>
            detalle =
                new ArrayList<>();

        for (SesionClase sesion : sesiones) {

            long reservas =
                    repository
                        .contarReservasSesion(
                            sesion.getId());

            if (sesion.getEstado()
                    == EstadoSesionClase.PROGRAMADA) {

                reservaciones +=
                        reservas;

                capacidad +=
                        sesion.getCupoMaximo();
            }

            GrupoAcumulado grupo =
                    grupos.computeIfAbsent(
                        sesion
                            .getGrupo()
                            .getId(),
                        id ->
                            new GrupoAcumulado(
                                sesion
                                    .getGrupo()
                                    .getId(),
                                sesion
                                    .getGrupo()
                                    .getNombre(),
                                sesion
                                    .getGrupo()
                                    .getTipoServicio()
                                    .name()
                            )
                    );

            grupo.sesiones++;

            if (sesion.getEstado()
                    == EstadoSesionClase.PROGRAMADA) {

                grupo.reservaciones +=
                        reservas;

                grupo.capacidad +=
                        sesion.getCupoMaximo();
            }

            InstructorAcumulado instructor =
                    instructores.computeIfAbsent(
                        sesion
                            .getInstructor()
                            .getId(),
                        id ->
                            new InstructorAcumulado(
                                sesion
                                    .getInstructor()
                                    .getId(),
                                sesion
                                    .getInstructor()
                                    .getNombre()
                                + " "
                                + sesion
                                    .getInstructor()
                                    .getApellidos()
                            )
                    );

            instructor.sesiones++;

            if (sesion.getEstado()
                    == EstadoSesionClase.PROGRAMADA) {

                instructor.reservaciones +=
                        reservas;
            }

            detalle.add(
                ReporteClasesResponse
                    .Sesion
                    .builder()
                    .id(
                        sesion.getId())
                    .grupo(
                        sesion
                            .getGrupo()
                            .getNombre())
                    .servicio(
                        sesion
                            .getGrupo()
                            .getTipoServicio()
                            .name())
                    .instructor(
                        sesion
                            .getInstructor()
                            .getNombre()
                        + " "
                        + sesion
                            .getInstructor()
                            .getApellidos())
                    .fecha(
                        sesion.getFecha())
                    .horaInicio(
                        sesion.getHoraInicio())
                    .horaFin(
                        sesion.getHoraFin())
                    .cupo(
                        sesion.getCupoMaximo())
                    .reservaciones(
                        reservas)
                    .estado(
                        sesion
                            .getEstado()
                            .name())
                    .build()
            );
        }

        List<ReporteClasesResponse.Grupo>
            gruposResponse =
                grupos.values()
                    .stream()
                    .map(
                        grupo ->
                            ReporteClasesResponse
                                .Grupo
                                .builder()
                                .id(
                                    grupo.id)
                                .nombre(
                                    grupo.nombre)
                                .servicio(
                                    grupo.servicio)
                                .sesiones(
                                    grupo.sesiones)
                                .reservaciones(
                                    grupo.reservaciones)
                                .capacidad(
                                    grupo.capacidad)
                                .ocupacion(
                                    porcentaje(
                                        grupo.reservaciones,
                                        grupo.capacidad))
                                .build()
                    )
                    .toList();

        List<ReporteClasesResponse.Instructor>
            instructoresResponse =
                instructores.values()
                    .stream()
                    .map(
                        instructor ->
                            ReporteClasesResponse
                                .Instructor
                                .builder()
                                .id(
                                    instructor.id)
                                .nombre(
                                    instructor.nombre)
                                .sesiones(
                                    instructor.sesiones)
                                .reservaciones(
                                    instructor.reservaciones)
                                .build()
                    )
                    .toList();

        return ReporteClasesResponse.builder()
                .reservaciones(
                    reservaciones)
                .sesionesProgramadas(
                    programadas)
                .sesionesCanceladas(
                    canceladas)
                .ocupacionPromedio(
                    porcentaje(
                        reservaciones,
                        capacidad))
                .clientesAtendidos(
                    repository
                        .contarClientesClases(
                            inicio,
                            fin,
                            tipo))
                .grupos(
                    gruposResponse)
                .instructores(
                    instructoresResponse)
                .sesiones(
                    detalle)
                .build();
    }

    /* =====================================================
       PÁDEL
    ===================================================== */

    @Override
    public ReportePadelResponse padel(
            LocalDate inicio,
            LocalDate fin) {

        validarPeriodo(
                inicio,
                fin);

        List<ReservaPadel> reservas =
                repository.obtenerReservasPadel(
                        inicio,
                        fin);

        long reservadas = 0;
        long canceladas = 0;
        long horas = 0;

        long palas = 0;
        long pelotas = 0;

        double ingresoCancha = 0;
        double ingresoExtras = 0;

        Map<Long, CanchaAcumulada>
            canchas =
                new LinkedHashMap<>();

        List<ReportePadelResponse.Reserva>
            detalle =
                new ArrayList<>();

        for (ReservaPadel reserva : reservas) {

            long horasReserva =
                    Duration.between(
                        reserva.getHoraInicio(),
                        reserva.getHoraFin()
                    ).toHours();

            if (reserva.getEstado()
                    == EstadoReserva.RESERVADA) {

                reservadas++;

                horas +=
                        horasReserva;

                palas +=
                        reserva.getCantidadPalas();

                pelotas +=
                        reserva.getPaquetesPelotas();

                ingresoCancha +=
                        reserva.getPrecioCancha();

                ingresoExtras +=
                        reserva.getPrecioExtras();

                CanchaAcumulada cancha =
                        canchas.computeIfAbsent(
                            reserva
                                .getCancha()
                                .getId(),
                            id ->
                                new CanchaAcumulada(
                                    reserva
                                        .getCancha()
                                        .getId(),
                                    reserva
                                        .getCancha()
                                        .getNombre()
                                )
                        );

                cancha.reservaciones++;
                cancha.horas +=
                        horasReserva;
                cancha.ingresos +=
                        reserva.getTotal();

            } else {

                canceladas++;
            }

            detalle.add(
                ReportePadelResponse
                    .Reserva
                    .builder()
                    .id(
                        reserva.getId())
                    .cliente(
                        reserva
                            .getCliente()
                            .getNombre()
                        + " "
                        + reserva
                            .getCliente()
                            .getApellidos())
                    .cancha(
                        reserva
                            .getCancha()
                            .getNombre())
                    .fecha(
                        reserva.getFecha())
                    .horaInicio(
                        reserva.getHoraInicio())
                    .horaFin(
                        reserva.getHoraFin())
                    .horas(
                        horasReserva)
                    .palas(
                        reserva.getCantidadPalas())
                    .paquetesPelotas(
                        reserva.getPaquetesPelotas())
                    .total(
                        reserva.getTotal())
                    .estado(
                        reserva
                            .getEstado()
                            .name())
                    .build()
            );
        }

        List<ReportePadelResponse.Cancha>
            canchasResponse =
                canchas.values()
                    .stream()
                    .map(
                        cancha ->
                            ReportePadelResponse
                                .Cancha
                                .builder()
                                .id(
                                    cancha.id)
                                .nombre(
                                    cancha.nombre)
                                .reservaciones(
                                    cancha.reservaciones)
                                .horas(
                                    cancha.horas)
                                .ingresos(
                                    cancha.ingresos)
                                .build()
                    )
                    .toList();

        return ReportePadelResponse.builder()
                .reservaciones(
                    reservadas)
                .reservacionesCanceladas(
                    canceladas)
                .horasReservadas(
                    horas)
                .ingresosCancha(
                    ingresoCancha)
                .ingresosExtras(
                    ingresoExtras)
                .ingresosTotales(
                    ingresoCancha
                    + ingresoExtras)
                .palasRentadas(
                    palas)
                .paquetesPelotas(
                    pelotas)
                .canchas(
                    canchasResponse)
                .detalle(
                    detalle)
                .build();
    }

    /* =====================================================
       CLIENTES
    ===================================================== */

    @Override
    public ReporteClientesResponse clientes(
            LocalDate fecha) {

        List<Cliente> clientes =
                repository.obtenerClientesActivos();

        Set<Long> gym =
                new HashSet<>(
                    repository
                        .obtenerClientesGym(
                            fecha)
                );

        Set<Long> indoor =
                new HashSet<>(
                    repository
                        .obtenerClientesServicio(
                            TipoServicioReserva.INDOOR,
                            fecha)
                );

        Set<Long> barre =
                new HashSet<>(
                    repository
                        .obtenerClientesServicio(
                            TipoServicioReserva.BARRE,
                            fecha)
                );

        long sinServicio = 0;

        long multiples = 0;

        List<ReporteClientesResponse.Cliente>
            detalle =
                new ArrayList<>();

        for (Cliente cliente : clientes) {

            boolean tieneGym =
                    gym.contains(
                        cliente.getId());

            boolean tieneIndoor =
                    indoor.contains(
                        cliente.getId());

            boolean tieneBarre =
                    barre.contains(
                        cliente.getId());

            int servicios =
                    (tieneGym ? 1 : 0)
                    +
                    (tieneIndoor ? 1 : 0)
                    +
                    (tieneBarre ? 1 : 0);

            if (servicios == 0) {

                sinServicio++;
            }

            if (servicios > 1) {

                multiples++;
            }

            detalle.add(
                ReporteClientesResponse
                    .Cliente
                    .builder()
                    .id(
                        cliente.getId())
                    .nombre(
                        cliente.getNombre()
                        + " "
                        + cliente.getApellidos())
                    .telefono(
                        cliente.getTelefono())
                    .correo(
                        cliente.getCorreo())
                    .gym(
                        tieneGym)
                    .indoor(
                        tieneIndoor)
                    .barre(
                        tieneBarre)
                    .serviciosActivos(
                        servicios)
                    .build()
            );
        }

        return ReporteClientesResponse.builder()
                .clientesActivos(
                    clientes.size())
                .conGym(
                    gym.size())
                .conIndoor(
                    indoor.size())
                .conBarre(
                    barre.size())
                .sinServicioActivo(
                    sinServicio)
                .conMasDeUnServicio(
                    multiples)
                .detalle(
                    detalle)
                .build();
    }

    /* =====================================================
       UTILIDADES
    ===================================================== */

    private Number numero(
            Object valor) {

        return valor == null
                ? 0
                : (Number) valor;
    }

    private double porcentaje(
            long valor,
            long total) {

        if (total <= 0) {

            return 0;
        }

        return Math.round(
                (
                    valor
                    * 10000.0
                    / total
                )
            )
            / 100.0;
    }

    private static class GrupoAcumulado {

        private final Long id;

        private final String nombre;

        private final String servicio;

        private long sesiones;

        private long reservaciones;

        private long capacidad;

        private GrupoAcumulado(
                Long id,
                String nombre,
                String servicio) {

            this.id = id;
            this.nombre = nombre;
            this.servicio = servicio;
        }
    }

    private static class InstructorAcumulado {

        private final Long id;

        private final String nombre;

        private long sesiones;

        private long reservaciones;

        private InstructorAcumulado(
                Long id,
                String nombre) {

            this.id = id;
            this.nombre = nombre;
        }
    }

    private static class CanchaAcumulada {

        private final Long id;

        private final String nombre;

        private long reservaciones;

        private long horas;

        private double ingresos;

        private CanchaAcumulada(
                Long id,
                String nombre) {

            this.id = id;
            this.nombre = nombre;
        }
    }
}