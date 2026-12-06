package alpha.sistemaweb.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ProductoResponse;
import alpha.sistemaweb.service.InventarioVenta;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final InventarioVenta inventario;

    @GetMapping
    public List<ProductoResponse> obtenerTodos() {
        return inventario.catalogo().stream().map(ProductoController::respuesta).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductoResponse> obtenerPorId(@PathVariable long id) {
        return ResponseEntity.of(inventario.buscar(id).map(ProductoController::respuesta));
    }

    private static ProductoResponse respuesta(InventarioVenta.Articulo articulo) {
        return ProductoResponse.builder().id(articulo.id()).nombre(articulo.nombre())
                .precio(articulo.precio().doubleValue()).existencia(articulo.existencia())
                .activo(true).build();
    }
}
