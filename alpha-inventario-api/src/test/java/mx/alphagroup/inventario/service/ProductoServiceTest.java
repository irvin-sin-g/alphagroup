package mx.alphagroup.inventario.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import mx.alphagroup.inventario.dto.ProductoCreateRequest;
import mx.alphagroup.inventario.dto.ProductoUpdateRequest;
import mx.alphagroup.inventario.entity.Categoria;
import mx.alphagroup.inventario.entity.Producto;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.repository.CategoriaRepository;
import mx.alphagroup.inventario.repository.MovimientoRepository;
import mx.alphagroup.inventario.repository.ProductoRepository;
import org.junit.jupiter.api.Test;

class ProductoServiceTest {

    private final ProductoRepository productos = mock(ProductoRepository.class);
    private final CategoriaRepository categorias = mock(CategoriaRepository.class);
    private final ProductoService servicio = new ProductoService(productos, mock(MovimientoRepository.class), categorias);
    private final Categoria padel = new Categoria("Pádel", false, null);

    @Test
    void guardaElPrecioEnUnaCategoriaDeControl() {
        when(categorias.findByIdAndActivaTrue(1L)).thenReturn(Optional.of(padel));
        when(productos.save(any(Producto.class))).thenAnswer(llamada -> llamada.getArgument(0));
        var precio = new BigDecimal("35.00");
        var alta = new ProductoCreateRequest("Pelota para venta", 1L, 2, BigDecimal.ZERO, precio, 2);
        var producto = servicio.crear(alta, null);
        assertEquals(precio, producto.precioVenta());
        assertEquals(2, producto.stockMinimo());
    }

    @Test
    void exigeStockMinimoPositivoCuandoHayPrecio() {
        var alta = new ProductoCreateRequest("Pelota para venta", 1L, 0, BigDecimal.ZERO, BigDecimal.TEN, 0);
        assertThrows(NegocioException.class, () -> servicio.crear(alta, null));
    }

    @Test
    void permiteDejarElPrecioVacioOQuitarlo() {
        when(categorias.findByIdAndActivaTrue(1L)).thenReturn(Optional.of(padel));
        when(productos.save(any(Producto.class))).thenAnswer(llamada -> llamada.getArgument(0));
        var alta = new ProductoCreateRequest("Pelota de uso interno", 1L, 0, BigDecimal.ZERO, null, 0);
        assertEquals(BigDecimal.ZERO, servicio.crear(alta, null).precioVenta());

        var producto = new Producto("Pelota", padel, 0, BigDecimal.ZERO, BigDecimal.TEN, 0);
        when(productos.findByIdAndActivoTrue(1L)).thenReturn(Optional.of(producto));
        var edicion = new ProductoUpdateRequest("Pelota", 1L, BigDecimal.ZERO, null, 0);
        assertEquals(BigDecimal.ZERO, servicio.actualizar(1L, edicion).precioVenta());
    }
}
