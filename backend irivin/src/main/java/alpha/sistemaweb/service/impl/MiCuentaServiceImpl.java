package alpha.sistemaweb.service.impl;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ClienteMembresiaResponse;
import alpha.sistemaweb.dto.ClientePlanReservaResponse;
import alpha.sistemaweb.dto.ClienteResponse;
import alpha.sistemaweb.dto.MiCuentaResponse;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.ClienteMembresia;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.ClienteMembresiaRepository;
import alpha.sistemaweb.repository.UsuarioRepository;
import alpha.sistemaweb.service.MiCuentaService;
import alpha.sistemaweb.service.ReservaClaseService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MiCuentaServiceImpl
        implements MiCuentaService {

    private final UsuarioRepository
            usuarioRepository;

    private final ClienteMembresiaRepository
            clienteMembresiaRepository;

    private final ReservaClaseService
            reservaClaseService;

    @Override
    @Transactional(readOnly = true)
    public MiCuentaResponse obtener(
            String correo) {

        Usuario usuario =
                usuarioRepository
                        .findByCorreoIgnoreCase(
                                correo)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Usuario no encontrado"));

        if (usuario.getRol()
                != Rol.CLIENTE) {

            throw new RuntimeException(
                    "La cuenta no corresponde a un cliente");
        }

        Cliente cliente =
                usuario.getCliente();

        if (cliente == null
                || !cliente.isActivo()) {

            throw new RuntimeException(
                    "La cuenta no tiene un cliente activo relacionado");
        }

        ClienteResponse clienteResponse =
                convertirCliente(
                        cliente);

        ClienteMembresiaResponse membresia =
                obtenerMembresiaActual(
                        cliente.getId());

        List<ClientePlanReservaResponse> planes =
                reservaClaseService
                        .obtenerPlanesCliente(
                                cliente.getId());

        return MiCuentaResponse
                .builder()
                .cliente(
                        clienteResponse)
                .membresia(
                        membresia)
                .planes(
                        planes)
                .build();
    }

    private ClienteResponse convertirCliente(
            Cliente cliente) {

        return ClienteResponse
                .builder()
                .id(
                        cliente.getId())
                .nombre(
                        cliente.getNombre())
                .apellidos(
                        cliente.getApellidos())
                .telefono(
                        cliente.getTelefono())
                .correo(
                        cliente.getCorreo())
                .tieneFoto(
                        cliente.getFoto() != null
                        && cliente
                            .getFoto()
                            .length > 0)
                .activo(
                        cliente.isActivo())
                .build();
    }

    private ClienteMembresiaResponse
            obtenerMembresiaActual(
                    Long clienteId) {

        LocalDate hoy =
                LocalDate.now();

        return clienteMembresiaRepository
                .findFirstByClienteIdAndActivoTrueAndFechaInicioLessThanEqualAndFechaFinGreaterThanEqualOrderByFechaFinDescIdDesc(
                        clienteId,
                        hoy,
                        hoy)
                .map(this::convertirMembresia)
                .orElse(null);
    }

    private ClienteMembresiaResponse
            convertirMembresia(
                    ClienteMembresia registro) {

        return ClienteMembresiaResponse
                .builder()
                .id(
                        registro.getId())
                .clienteId(
                        registro
                            .getCliente()
                            .getId())
                .nombreCliente(
                        registro
                            .getCliente()
                            .getNombre()
                        + " "
                        + registro
                            .getCliente()
                            .getApellidos())
                .membresiaId(
                        registro
                            .getMembresia()
                            .getId())
                .nombreMembresia(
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
                        calcularEstado(
                                registro))
                .build();
    }

    private String calcularEstado(
            ClienteMembresia registro) {

        LocalDate hoy =
                LocalDate.now();

        if (hoy.isBefore(
                registro.getFechaInicio())) {

            return "PENDIENTE";
        }

        if (hoy.isAfter(
                registro.getFechaFin())) {

            return "VENCIDA";
        }

        return "VIGENTE";
    }
}