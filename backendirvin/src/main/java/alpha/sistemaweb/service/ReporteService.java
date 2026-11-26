package alpha.sistemaweb.service;

import java.time.LocalDate;

import alpha.sistemaweb.dto.ReporteClientesResponse;
import alpha.sistemaweb.dto.ReporteClasesResponse;
import alpha.sistemaweb.dto.ReporteMembresiasResponse;
import alpha.sistemaweb.dto.ReportePadelResponse;
import alpha.sistemaweb.dto.ReporteResumenResponse;
import alpha.sistemaweb.dto.ReporteVentasResponse;
import alpha.sistemaweb.model.TipoServicioReserva;

public interface ReporteService {

    ReporteResumenResponse resumen(
            LocalDate inicio,
            LocalDate fin);

    ReporteVentasResponse ventas(
            LocalDate inicio,
            LocalDate fin);

    ReporteMembresiasResponse membresias(
            LocalDate inicio,
            LocalDate fin);

    ReporteClasesResponse clases(
            LocalDate inicio,
            LocalDate fin,
            TipoServicioReserva tipo);

    ReportePadelResponse padel(
            LocalDate inicio,
            LocalDate fin);

    ReporteClientesResponse clientes(
            LocalDate fecha);
}