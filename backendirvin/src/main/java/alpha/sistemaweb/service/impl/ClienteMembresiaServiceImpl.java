package alpha.sistemaweb.service.impl;


import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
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

        return registrar(clienteId, request, false);
    }

    @Override
    @Transactional
    public ClienteMembresiaResponse renovar(Long clienteId, ContratacionMembresiaRequest request) {
        return registrar(clienteId, request, true);
    }

    @Override
    @Transactional(readOnly = true)
    public ClienteMembresiaResponse previsualizar(Long clienteId, Long membresiaId) {
        Cliente cliente = buscarCliente(clienteId);
        Membresia membresia = buscarMembresia(membresiaId);
        LocalDateTime ahora = LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS);
        return convertirAResponse(prepararRegistro(cliente, membresia, ahora, inicioPara(clienteId, ahora)));
    }

    private ClienteMembresiaResponse registrar(
            Long clienteId, ContratacionMembresiaRequest request, boolean renovacion) {

        Cliente cliente = clienteRepository.findActivoParaActualizar(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
        Membresia membresia = buscarMembresia(request.getMembresiaId());
        LocalDateTime ahora = LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS);
        LocalDateTime inicio = inicioPara(clienteId, ahora);
        if (!renovacion && inicio.isAfter(ahora)) {
            throw new RuntimeException(
                    "El cliente ya tiene una membresía vigente o programada. Utiliza la opción renovar.");
        }

        ClienteMembresia registro = prepararRegistro(cliente, membresia, ahora, inicio);
        return convertirAResponse(clienteMembresiaRepository.save(registro));
    }

    private LocalDateTime inicioPara(Long clienteId, LocalDateTime ahora) {
        return clienteMembresiaRepository
                .findByClienteIdAndActivoTrueOrderByFechaInicioDesc(clienteId).stream()
                .map(ClienteMembresia::finVigencia)
                .max(Comparator.naturalOrder())
                .filter(fin -> fin.isAfter(ahora))
                .orElse(ahora);
    }

    private ClienteMembresia prepararRegistro(
            Cliente cliente, Membresia membresia, LocalDateTime ahora, LocalDateTime inicio) {
        return ClienteMembresia.builder()
                .cliente(cliente)
                .membresia(membresia)
                .fechaRegistro(ahora)
                .fechaInicio(inicio.toLocalDate())
                .fechaFin(inicio.plusDays(membresia.getDuracionDias()).toLocalDate())
                .horaVigencia(inicio.toLocalTime())
                .precioPagado(membresia.getPrecio())
                .activo(true)
                .build();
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

        LocalDateTime ahora = LocalDateTime.now();
        LocalDate hoy = ahora.toLocalDate();

        ClienteMembresia membresiaActual =
                clienteMembresiaRepository
                        .findByClienteIdAndActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaFinDescIdDesc(
                                clienteId,
                                hoy,
                                hoy).stream()
                        .filter(registro -> "VIGENTE".equals(registro.estadoEn(ahora)))
                        .findFirst()
                        .orElseThrow(() ->
                                new org.springframework.web.server.ResponseStatusException(
                                        org.springframework.http.HttpStatus.NOT_FOUND,
                                        "El cliente no tiene una membresía vigente"));

        return convertirAResponse(membresiaActual);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClienteMembresiaResponse> obtenerVigentes() {

        LocalDateTime ahora = LocalDateTime.now();
        LocalDate hoy = ahora.toLocalDate();

        return clienteMembresiaRepository
                .findByActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqual(
                        hoy,
                        hoy)
                .stream()
                .filter(registro ->
                        registro.getCliente().isActivo() && "VIGENTE".equals(registro.estadoEn(ahora)))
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

        LocalDateTime ahora = LocalDateTime.now();
        LocalDate hoy = ahora.toLocalDate();
        LocalDate limite = hoy.plusDays(dias);

        return clienteMembresiaRepository
                .findByActivoTrueAndFechaInicioLessThanEqualAndFechaFinBetween(
                        hoy,
                        hoy,
                        limite)
                .stream()
                .filter(registro ->
                        registro.getCliente().isActivo() && "VIGENTE".equals(registro.estadoEn(ahora)))
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClienteMembresiaResponse> obtenerVencidas() {

        LocalDateTime ahora = LocalDateTime.now();
        LocalDate hoy = ahora.toLocalDate();

        return clienteMembresiaRepository
                .findClientesVencidos(hoy, ahora.toLocalTime())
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
                .horaVigencia(clienteMembresia.getHoraVigencia())
                .fechaRegistro(clienteMembresia.getFechaRegistro())
                .precioPagado(
                        clienteMembresia.getPrecioPagado())
                .estado(
                        clienteMembresia.estadoEn(LocalDateTime.now()))
                .build();
    }

}
