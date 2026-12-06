package alpha.sistemaweb.service.impl;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import alpha.sistemaweb.dto.DetalleVentaRequest;
import alpha.sistemaweb.dto.VentaRequest;
import alpha.sistemaweb.model.MetodoPago;
import alpha.sistemaweb.model.Venta;
import alpha.sistemaweb.repository.VentaRepository;
import alpha.sistemaweb.service.InventarioVenta;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class VentaServiceImplTest {

    private final VentaRepository ventas = mock(VentaRepository.class);
    private final InventarioVenta inventario = mock(InventarioVenta.class);
    private final VentaServiceImpl servicio = new VentaServiceImpl(ventas, inventario);

    @Test
    void agrupaLineasYDescuentaUnaVez() {
        var agua = new InventarioVenta.Articulo(7L, "Agua", new BigDecimal("12.50"), 3);
        when(inventario.bloquear(7L)).thenReturn(Optional.of(agua));
        when(ventas.save(any(Venta.class))).thenAnswer(invocation -> {
            Venta venta = invocation.getArgument(0);
            venta.setId(91L);
            return venta;
        });
        var resultado = servicio.registrar(request(linea(7L, 1), linea(7L, 2)));
        assertEquals(37.50, resultado.getTotal());
        assertEquals(1, resultado.getDetalles().size());
        assertEquals(7L, resultado.getDetalles().getFirst().getProductoId());
        assertEquals(3, resultado.getDetalles().getFirst().getCantidad());
        verify(inventario).descontar(eq(agua), eq(3), eq(91L), notNull(), isNull());
    }

    @Test
    void existenciaInsuficienteRechazaLaVentaCompleta() {
        when(inventario.bloquear(7L)).thenReturn(Optional.of(
                new InventarioVenta.Articulo(7L, "Agua", new BigDecimal("12.50"), 4)));
        when(inventario.bloquear(8L)).thenReturn(Optional.of(
                new InventarioVenta.Articulo(8L, "Barra", new BigDecimal("12.50"), 1)));
        var error = assertThrows(ResponseStatusException.class,
                () -> servicio.registrar(request(linea(8L, 2), linea(7L, 1))));
        assertEquals(409, error.getStatusCode().value());
        var orden = inOrder(inventario);
        orden.verify(inventario).bloquear(7L);
        orden.verify(inventario).bloquear(8L);
        orden.verifyNoMoreInteractions();
        verifyNoInteractions(ventas);
    }

    @Test
    void rechazaElPrecioAnteriorAntesDeGuardarLaVenta() {
        when(inventario.bloquear(7L)).thenReturn(Optional.of(
                new InventarioVenta.Articulo(7L, "Agua", new BigDecimal("15.00"), 4)));
        var error = assertThrows(ResponseStatusException.class,
                () -> servicio.registrar(request(linea(7L, 1))));
        assertEquals(409, error.getStatusCode().value());
        verifyNoInteractions(ventas);
    }

    private static VentaRequest request(DetalleVentaRequest... lineas) {
        return new VentaRequest(MetodoPago.EFECTIVO, List.of(lineas));
    }

    private static DetalleVentaRequest linea(long id, int cantidad) {
        return new DetalleVentaRequest(id, cantidad, new BigDecimal("12.50"));
    }
}
