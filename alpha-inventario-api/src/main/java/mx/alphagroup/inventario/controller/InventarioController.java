package mx.alphagroup.inventario.controller;

import mx.alphagroup.inventario.dto.AlertaStockResponse;
import mx.alphagroup.inventario.service.ProductoService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inventario")
public class InventarioController {

    private final ProductoService productoService;

    public InventarioController(ProductoService productoService) {
        this.productoService = productoService;
    }

    /** RF-15: alertas de stock bajo / agotado. */
    @GetMapping("/alertas")
    public List<AlertaStockResponse> alertas() {
        return productoService.alertasStockBajo();
    }
}
