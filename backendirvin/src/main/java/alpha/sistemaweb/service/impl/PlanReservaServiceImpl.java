package alpha.sistemaweb.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.PlanReservaRequest;
import alpha.sistemaweb.dto.PlanReservaResponse;
import alpha.sistemaweb.model.PlanReserva;
import alpha.sistemaweb.model.TipoServicioReserva;
import alpha.sistemaweb.repository.PlanReservaRepository;
import alpha.sistemaweb.service.PlanReservaService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PlanReservaServiceImpl
        implements PlanReservaService {

    private final PlanReservaRepository repository;

    @Override
    @Transactional
    public void actualizarPrecio(Long id, double precio) {
        if (repository.actualizarPrecio(id, precio) == 0 && repository.findByIdAndActivoTrue(id).isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.NOT_FOUND, "Plan no encontrado");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<PlanReservaResponse>
            obtenerTodos() {

        return repository
                .findByActivoTrueOrderByTipoServicioAscPrecioAsc()
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PlanReservaResponse>
            obtenerPorServicio(
                    TipoServicioReserva tipo) {

        return repository
                .findByTipoServicioAndActivoTrueOrderByPrecioAsc(
                        tipo)
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Override
    @Transactional
    public PlanReservaResponse crear(
            PlanReservaRequest request) {

        validar(request);

        PlanReserva plan =
                PlanReserva.builder()
                        .tipoServicio(
                                request.getTipoServicio())
                        .nombre(
                                request.getNombre().trim())
                        .duracionDias(
                                request.getDuracionDias())
                        .cantidadClases(
                                request.getCantidadClases())
                        .maxClasesSemana(
                                request.getMaxClasesSemana())
                        .incluyeGym(
                                request.isIncluyeGym())
                        .precio(
                                request.getPrecio())
                        .descripcion(
                                normalizar(
                                        request.getDescripcion()))
                        .activo(true)
                        .build();

        return convertir(
                repository.save(plan));
    }

    @Override
    @Transactional
    public PlanReservaResponse actualizar(
            Long id,
            PlanReservaRequest request) {

        validar(request);

        PlanReserva plan =
                repository
                        .findByIdAndActivoTrue(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Plan no encontrado"));

        plan.setTipoServicio(
                request.getTipoServicio());

        plan.setNombre(
                request.getNombre().trim());

        plan.setDuracionDias(
                request.getDuracionDias());

        plan.setCantidadClases(
                request.getCantidadClases());

        plan.setMaxClasesSemana(
                request.getMaxClasesSemana());

        plan.setIncluyeGym(
                request.isIncluyeGym());

        plan.setPrecio(
                request.getPrecio());

        plan.setDescripcion(
                normalizar(
                        request.getDescripcion()));

        return convertir(
                repository.save(plan));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {

        PlanReserva plan =
                repository
                        .findByIdAndActivoTrue(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Plan no encontrado"));

        plan.setActivo(false);

        repository.save(plan);
    }

    private void validar(
            PlanReservaRequest request) {

        if (request.getDuracionDias() < 1) {

            throw new RuntimeException(
                    "La duración debe ser mayor a cero");
        }

        if (request.getPrecio() <= 0) {

            throw new RuntimeException(
                    "El precio debe ser mayor a cero");
        }
    }

    private String normalizar(
            String valor) {

        if (valor == null
                || valor.trim().isEmpty()) {

            return null;
        }

        return valor.trim();
    }

    private PlanReservaResponse convertir(
            PlanReserva plan) {

        return PlanReservaResponse.builder()
                .id(plan.getId())
                .tipoServicio(
                        plan.getTipoServicio())
                .nombre(plan.getNombre())
                .duracionDias(
                        plan.getDuracionDias())
                .cantidadClases(
                        plan.getCantidadClases())
                .maxClasesSemana(
                        plan.getMaxClasesSemana())
                .incluyeGym(
                        plan.isIncluyeGym())
                .precio(plan.getPrecio())
                .descripcion(
                        plan.getDescripcion())
                .activo(plan.isActivo())
                .build();
    }
}
