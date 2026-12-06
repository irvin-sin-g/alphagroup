package alpha.sistemaweb.service.impl;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.ArgumentCaptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import alpha.sistemaweb.dto.ClienteRequest;
import alpha.sistemaweb.model.Cliente;
import alpha.sistemaweb.model.Rol;
import alpha.sistemaweb.model.Usuario;
import alpha.sistemaweb.repository.ClienteRepository;
import alpha.sistemaweb.repository.UsuarioRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ClienteServiceImplTest {

    private final ClienteRepository clientes = mock(ClienteRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);
    private final ClienteServiceImpl servicio = new ClienteServiceImpl(clientes, usuarios, encoder);

    @BeforeEach
    void iniciarSesionDeAdmin() {
        SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                "admin@example.com", null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))));
    }

    @AfterEach
    void limpiarSesion() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void guardaElClienteConUnaCuentaVinculada() {
        when(clientes.save(any(Cliente.class))).thenAnswer(invocation -> {
            Cliente cliente = invocation.getArgument(0);
            cliente.setId(12L);
            return cliente;
        });
        when(encoder.encode("temporal-QA")).thenReturn("hash-de-prueba");
        var alta = new ClienteRequest("Ana", "Prueba", null, "ANA@example.com", "temporal-QA");
        assertEquals(12L, servicio.crear(alta).getId());
        var cuenta = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarios).save(cuenta.capture());
        assertEquals(12L, cuenta.getValue().getCliente().getId());
        assertEquals(Rol.CLIENTE, cuenta.getValue().getRol());
        assertEquals("ana@example.com", cuenta.getValue().getCorreo());
        assertEquals("hash-de-prueba", cuenta.getValue().getPassword());
    }

    @Test
    void puedeVincularUnClienteAnteriorSinCrearOtroCliente() {
        Cliente cliente = Cliente.builder().id(12L).activo(true).build();
        when(clientes.findByIdAndActivoTrue(12L)).thenReturn(Optional.of(cliente));
        when(clientes.findByActivoTrueAndCorreoIgnoreCase("ana@example.com")).thenReturn(List.of(cliente));
        when(encoder.encode("temporal-QA")).thenReturn("hash-de-prueba");
        servicio.actualizar(12L, new ClienteRequest("Ana", "Prueba", null, "ana@example.com", "temporal-QA"));
        verify(usuarios).save(argThat(usuario -> usuario.getCliente() == cliente));
        verify(clientes, never()).save(any());
    }

    @Test
    void rechazaUnaCuentaExistenteSinSobrescribirla() {
        Cliente cliente = Cliente.builder().id(12L).activo(true).build();
        when(clientes.findByIdAndActivoTrue(12L)).thenReturn(Optional.of(cliente));
        when(usuarios.findByCorreoIgnoreCase("ana@example.com")).thenReturn(
                Optional.of(Usuario.builder().id(8L).rol(Rol.ADMIN).build()));
        var error = assertThrows(ResponseStatusException.class, () ->
                servicio.actualizar(12L, new ClienteRequest("Ana", "Prueba", null, "ana@example.com", "temporal-QA")));
        assertEquals(409, error.getStatusCode().value());
        verify(usuarios, never()).save(any());
    }

    @Test
    void recepcionNoPuedeRestablecerLaCuentaDeUnCliente() {
        SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                "recepcion@example.com", null, List.of(new SimpleGrantedAuthority("ROLE_RECEPCIONISTA"))));
        Cliente cliente = Cliente.builder().id(12L).activo(true).build();
        when(clientes.findByIdAndActivoTrue(12L)).thenReturn(Optional.of(cliente));
        var error = assertThrows(ResponseStatusException.class, () ->
                servicio.actualizar(12L, new ClienteRequest("Ana", "Prueba", null, "ana@example.com", "temporal-QA")));
        assertEquals(403, error.getStatusCode().value());
        verify(usuarios, never()).save(any());
    }
}
