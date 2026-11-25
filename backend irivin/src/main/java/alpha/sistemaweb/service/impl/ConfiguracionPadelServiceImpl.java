package alpha.sistemaweb.service.impl;

import java.time.LocalTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ConfiguracionPadelRequest;
import alpha.sistemaweb.dto.ConfiguracionPadelResponse;
import alpha.sistemaweb.model.ConfiguracionPadel;
import alpha.sistemaweb.repository.ConfiguracionPadelRepository;
import alpha.sistemaweb.service.ConfiguracionPadelService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ConfiguracionPadelServiceImpl
        implements ConfiguracionPadelService {

    private final ConfiguracionPadelRepository repository;

    @Override
    @Transactional
    public ConfiguracionPadelResponse obtener() {

        ConfiguracionPadel configuracion =
                obtenerEntidad();

        return convertir(
                configuracion);
    }

    @Override
    @Transactional
    public ConfiguracionPadelResponse actualizar(
            ConfiguracionPadelRequest request) {

        validarHorarios(
                request);

        ConfiguracionPadel configuracion =
                obtenerEntidad();

        configuracion.setTarifaDia(
                request.getTarifaDia());

        configuracion.setTarifaNoche(
                request.getTarifaNoche());

        configuracion.setPrecioPala(
                request.getPrecioPala());

        configuracion.setPrecioPaquetePelotas(
                request.getPrecioPaquetePelotas());

        configuracion.setHoraApertura(
                request.getHoraApertura());

        configuracion.setHoraCambioTarifa(
                request.getHoraCambioTarifa());

        configuracion.setHoraCierre(
                request.getHoraCierre());

        return convertir(
                repository.save(
                        configuracion));
    }

    private ConfiguracionPadel obtenerEntidad() {

        return repository
                .findAll()
                .stream()
                .findFirst()
                .orElseGet(
                        () ->
                            repository.save(
                                ConfiguracionPadel
                                    .builder()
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
                                    .build()
                            )
                );
    }

    private void validarHorarios(
            ConfiguracionPadelRequest request) {

        if (!request
                .getHoraApertura()
                .isBefore(
                    request
                        .getHoraCambioTarifa())) {

            throw new RuntimeException(
                    "La hora de apertura debe ser anterior al cambio de tarifa");
        }

        if (!request
                .getHoraCambioTarifa()
                .isBefore(
                    request
                        .getHoraCierre())) {

            throw new RuntimeException(
                    "La hora de cambio de tarifa debe ser anterior al cierre");
        }
    }

    private ConfiguracionPadelResponse convertir(
            ConfiguracionPadel configuracion) {

        return ConfiguracionPadelResponse
                .builder()
                .id(
                    configuracion.getId())
                .tarifaDia(
                    configuracion
                        .getTarifaDia())
                .tarifaNoche(
                    configuracion
                        .getTarifaNoche())
                .precioPala(
                    configuracion
                        .getPrecioPala())
                .precioPaquetePelotas(
                    configuracion
                        .getPrecioPaquetePelotas())
                .horaApertura(
                    configuracion
                        .getHoraApertura())
                .horaCambioTarifa(
                    configuracion
                        .getHoraCambioTarifa())
                .horaCierre(
                    configuracion
                        .getHoraCierre())
                .build();
    }
}