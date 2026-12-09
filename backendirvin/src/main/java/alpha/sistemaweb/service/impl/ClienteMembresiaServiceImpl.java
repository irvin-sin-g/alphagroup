package alpha.sistemaweb.service.impl;


import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ClienteMembresiaResponse;
import alpha.sistemaweb.dto.ContratacionMembresiaRequest;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ClienteMembresia;
import alpha.sistemaweb.model.Membresia;
import alpha.sistemaweb.repository.ClienteMembresiaRepository;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.MembresiaRepository;
import alpha.sistemaweb.service.ClienteMembresiaService;
import lombok.RequiredArgsConstructor;



@Service
@RequiredArgsConstructor
public class ClienteMembresiaServiceImpl
        implements ClienteMembresiaService {

    private final ClienteRepository clienteRepository;
    private final MembresiaRepository membresiaRepository;
    private final ClienteMembresiaRepository clienteMembresiaRepository;

    @Override
    @Transactional
    public ClienteMembresiaResponse contratar(
            Long clienteId,
            ContratacionMembresiaRequest request) {

        Cliente cliente = buscarCliente(clienteId);

        Membresia membresia =
                buscarMembresia(request.getMembresiaId());

        LocalDate hoy = LocalDate.now();

        clienteMembresiaRepository
        		.findFirstByClienteIdAndActivoTrueOrderByFechaFinDescIdDesc(
                clienteId)
                .ifPresent(ultima -> {

                    if (!ultima.getFechaFin().isBefore(hoy)) {

                        throw new RuntimeException(
                                "El cliente ya tiene una membresía vigente o programada. Utiliza la opción renovar.");
                    }
                });

        LocalDate fechaInicio = hoy;

        LocalDate fechaFin = fechaInicio.plusDays(
                membresia.getDuracionDias() - 1L);

        ClienteMembresia contratacion =
                ClienteMembresia.builder()
                        .cliente(cliente)
                        .membresia(membresia)
                        .fechaInicio(fechaInicio)
                        .fechaFin(fechaFin)
                        .precioPagado(
                                membresia.getPrecio())
                        .activo(true)
                        .build();

        ClienteMembresia guardada =
                clienteMembresiaRepository.save(
                        contratacion);

        return convertirAResponse(guardada);
    }

    @Override
    @Transactional
    public ClienteMembresiaResponse renovar(
            Long clienteId,
            ContratacionMembresiaRequest request) {

        Cliente cliente = buscarCliente(clienteId);

        Membresia membresia =
                buscarMembresia(request.getMembresiaId());

        LocalDate hoy = LocalDate.now();

        LocalDate fechaInicio =
                clienteMembresiaRepository
                .findFirstByClienteIdAndActivoTrueOrderByFechaFinDescIdDesc(
                        clienteId)
                        .map(ultima -> {

                            if (!ultima.getFechaFin().isBefore(hoy)) {

                                return ultima
                                        .getFechaFin()
                                        .plusDays(1);
                            }

                            return hoy;
                        })
                        .orElse(hoy);

        LocalDate fechaFin = fechaInicio.plusDays(
                membresia.getDuracionDias() - 1L);

        ClienteMembresia renovacion =
                ClienteMembresia.builder()
                        .cliente(cliente)
                        .membresia(membresia)
                        .fechaInicio(fechaInicio)
                        .fechaFin(fechaFin)
                        .precioPagado(
                                membresia.getPrecio())
                        .activo(true)
                        .build();

        ClienteMembresia guardada =
                clienteMembresiaRepository.save(
                        renovacion);

        return convertirAResponse(guardada);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClienteMembresiaResponse> obtenerHistorial(
            Long clienteId) {

        buscarCliente(clienteId);

        return clienteMembresiaRepository
                .findByClienteIdAndActivoTrueOrderByFechaInicioDesc(
                        clienteId)
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ClienteMembresiaResponse obtenerMembresiaActual(
            Long clienteId) {

        buscarCliente(clienteId);

        LocalDate hoy = LocalDate.now();

        ClienteMembresia membresiaActual =
                clienteMembresiaRepository
                        .findFirstByClienteIdAndActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaFinDescIdDesc(
                                clienteId,
                                hoy,
                                hoy)
                        .orElseThrow(() ->
                                new org.springframework.web.server.ResponseStatusException(
                                        org.springframework.http.HttpStatus.NOT_FOUND,
                                        "El cliente no tiene una membresía vigente"));

        return convertirAResponse(membresiaActual);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClienteMembresiaResponse> obtenerVigentes() {

        LocalDate hoy = LocalDate.now();

        return clienteMembresiaRepository
                .findByActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqual(
                        hoy,
                        hoy)
                .stream()
                .filter(registro ->
                        registro.getCliente().isActivo())
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClienteMembresiaResponse> obtenerProximasAVencer(
            int dias) {

        if (dias < 0) {

            throw new RuntimeException(
                    "La cantidad de días no puede ser negativa");
        }

        LocalDate hoy = LocalDate.now();
        LocalDate limite = hoy.plusDays(dias);

        return clienteMembresiaRepository
                .findByActivoTrueAndFechaInicioLessThanEqualAndFechaFinBetween(
                        hoy,
                        hoy,
                        limite)
                .stream()
                .filter(registro ->
                        registro.getCliente().isActivo())
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClienteMembresiaResponse> obtenerVencidas() {

        LocalDate hoy = LocalDate.now();

        return clienteMembresiaRepository
                .findClientesVencidos(hoy)
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    private Cliente buscarCliente(Long clienteId) {

        return clienteRepository
                .findByIdAndActivoTrue(clienteId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Cliente no encontrado"));
    }

    private Membresia buscarMembresia(Long membresiaId) {

        return membresiaRepository
                .findByIdAndActivoTrue(membresiaId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Membresía no encontrada"));
    }

    private ClienteMembresiaResponse convertirAResponse(
            ClienteMembresia clienteMembresia) {

        return ClienteMembresiaResponse.builder()
                .id(clienteMembresia.getId())
                .clienteId(
                        clienteMembresia.getCliente().getId())
                .nombreCliente(
                        clienteMembresia.getCliente().getNombre()
                                + " "
                                + clienteMembresia.getCliente().getApellidos())
                .membresiaId(
                        clienteMembresia.getMembresia().getId())
                .nombreMembresia(
                        clienteMembresia.getMembresia().getNombre())
                .fechaInicio(
                        clienteMembresia.getFechaInicio())
                .fechaFin(
                        clienteMembresia.getFechaFin())
                .precioPagado(
                        clienteMembresia.getPrecioPagado())
                .estado(
                        calcularEstado(clienteMembresia))
                .build();
    }

    private String calcularEstado(
            ClienteMembresia clienteMembresia) {

        LocalDate hoy = LocalDate.now();

        if (hoy.isBefore(
                clienteMembresia.getFechaInicio())) {

            return "PENDIENTE";
        }

        if (hoy.isAfter(
                clienteMembresia.getFechaFin())) {

            return "VENCIDA";
        }

        return "VIGENTE";
    }
}