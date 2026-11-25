package alpha.sistemaweb.config;

import java.time.LocalTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import alpha.sistemaweb.model.CanchaPadel;
import alpha.sistemaweb.model.ConfiguracionPadel;
import alpha.sistemaweb.model.PlanReserva;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.repository.CanchaPadelRepository;
import alpha.sistemaweb.repository.ConfiguracionPadelRepository;
import alpha.sistemaweb.repository.PlanReservaRepository;

@Configuration
public class ReservacionesDataInitializer {

    @Bean
    CommandLineRunner inicializarReservaciones(
            CanchaPadelRepository canchaRepository,
            PlanReservaRepository planRepository,
            ConfiguracionPadelRepository configuracionRepository) {

        return args -> {

            /* =========================
               CANCHAS DE PÁDEL
            ========================= */

            if (!canchaRepository
                    .existsByNombreIgnoreCase(
                            "Cancha 1")) {

                canchaRepository.save(
                        CanchaPadel.builder()
                                .nombre(
                                    "Cancha 1")
                                .activo(true)
                                .build());
            }

            if (!canchaRepository
                    .existsByNombreIgnoreCase(
                            "Cancha 2")) {

                canchaRepository.save(
                        CanchaPadel.builder()
                                .nombre(
                                    "Cancha 2")
                                .activo(true)
                                .build());
            }

            /* =========================
               CONFIGURACIÓN INICIAL
               DE PÁDEL
            ========================= */

            if (configuracionRepository
                    .count() == 0) {

                configuracionRepository.save(
                        ConfiguracionPadel.builder()
                                .tarifaDia(
                                    150)
                                .tarifaNoche(
                                    300)
                                .precioPala(
                                    50)
                                .precioPaquetePelotas(
                                    50)
                                .horaApertura(
                                    LocalTime.of(
                                        7,
                                        0))
                                .horaCambioTarifa(
                                    LocalTime.of(
                                        17,
                                        0))
                                .horaCierre(
                                    LocalTime.of(
                                        23,
                                        0))
                                .build());
            }

            /*
             * Estos son únicamente valores
             * iniciales.
             *
             * Posteriormente pueden modificarse
             * desde el módulo.
             */

            if (planRepository.count() == 0) {

                /* =====================
                   INDOOR CYCLING
                ===================== */

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "Mensualidad + Gym",
                        30,
                        null,
                        null,
                        true,
                        1800,
                        "Mensualidad de Indoor Cycling con acceso a Gym");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "Mensualidad",
                        30,
                        null,
                        null,
                        false,
                        1400,
                        "Mensualidad de Indoor Cycling");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "12 clases",
                        30,
                        12,
                        3,
                        false,
                        900,
                        "12 clases, máximo 3 por semana");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "10 clases",
                        15,
                        10,
                        null,
                        false,
                        800,
                        "10 clases con vigencia de 15 días");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "8 clases",
                        30,
                        8,
                        2,
                        false,
                        650,
                        "8 clases, máximo 2 por semana");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "5 clases",
                        7,
                        5,
                        null,
                        false,
                        450,
                        "5 clases con vigencia de 7 días");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.INDOOR,
                        "Visita",
                        1,
                        1,
                        null,
                        false,
                        120,
                        "Acceso a una clase");

                /* =====================
                   BARRE
                ===================== */

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "Mensualidad + Gym",
                        30,
                        null,
                        null,
                        true,
                        1500,
                        "Mensualidad de Barre con acceso a Gym");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "Mensualidad",
                        30,
                        null,
                        null,
                        false,
                        1100,
                        "Mensualidad de Barre");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "12 clases",
                        30,
                        12,
                        3,
                        false,
                        750,
                        "12 clases, máximo 3 por semana");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "10 clases",
                        15,
                        10,
                        null,
                        false,
                        650,
                        "10 clases con vigencia de 15 días");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "8 clases",
                        30,
                        8,
                        2,
                        false,
                        550,
                        "8 clases, máximo 2 por semana");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "5 clases",
                        7,
                        5,
                        null,
                        false,
                        400,
                        "5 clases con vigencia de 7 días");

                guardarPlan(
                        planRepository,
                        TipoServicioReserva.BARRE,
                        "Visita",
                        1,
                        1,
                        null,
                        false,
                        100,
                        "Acceso a una clase");
            }
        };
    }

    private void guardarPlan(
            PlanReservaRepository repository,
            TipoServicioReserva tipo,
            String nombre,
            int duracion,
            Integer clases,
            Integer maxSemana,
            boolean incluyeGym,
            double precio,
            String descripcion) {

        repository.save(
                PlanReserva.builder()
                        .tipoServicio(
                            tipo)
                        .nombre(
                            nombre)
                        .duracionDias(
                            duracion)
                        .cantidadClases(
                            clases)
                        .maxClasesSemana(
                            maxSemana)
                        .incluyeGym(
                            incluyeGym)
                        .precio(
                            precio)
                        .descripcion(
                            descripcion)
                        .activo(true)
                        .build());
    }
}