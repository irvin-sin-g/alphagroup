package mx.alphagroup.inventario.config;

import java.math.BigDecimal;
import java.util.List;
import mx.alphagroup.inventario.dto.ProductoCreateRequest;
import mx.alphagroup.inventario.entity.Categoria;
import mx.alphagroup.inventario.entity.Producto;
import mx.alphagroup.inventario.repository.CategoriaRepository;
import mx.alphagroup.inventario.repository.ProductoRepository;
import mx.alphagroup.inventario.service.ProductoService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Carga únicamente categorías y productos de ejemplo; las cuentas viven en el backend principal. */
@Component
@ConditionalOnProperty(name = "alpha.seed.enabled", havingValue = "true")
public class DataInitializer implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);
    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoService productoService;

    public DataInitializer(ProductoRepository productoRepository, CategoriaRepository categoriaRepository,
                           ProductoService productoService) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
        this.productoService = productoService;
    }

    @Override
    public void run(String... args) {
        Categoria venta = crearCategoriaSiNoExiste("Productos de venta", true, "Artículos que se venden en recepción");
        crearCategoriaSiNoExiste("Gym", false, "Materiales y equipo del gym");
        crearCategoriaSiNoExiste("Padel", false, "Materiales y equipo de padel");
        crearCategoriaSiNoExiste("Barre", false, "Materiales y equipo de barre");
        crearCategoriaSiNoExiste("Indor", false, "Materiales y equipo de indor");
        List<Producto> huerfanos = productoRepository.findByActivoTrueOrderByNombreAsc().stream()
                .filter(p -> p.getCategoria() == null).toList();
        if (!huerfanos.isEmpty()) {
            huerfanos.forEach(p -> p.setCategoria(venta));
            productoRepository.saveAll(huerfanos);
        }
        if (productoRepository.count() == 0) {
            crear("Botella de agua 600 ml", venta, 48, "6.00", "12.00", 12);
            crear("Bebida hidratante 600 ml", venta, 30, "11.00", "20.00", 10);
            crear("Botella de agua 1.5 L", venta, 3, "9.00", "16.00", 10);
            crear("Bebida hidratante limón 500 ml", venta, 0, "12.00", "22.00", 6);
            log.info("Productos de demostración creados.");
        }
    }

    private Categoria crearCategoriaSiNoExiste(String nombre, boolean esDeVenta, String descripcion) {
        return categoriaRepository.findAll().stream().filter(c -> c.getNombre().equalsIgnoreCase(nombre))
                .findFirst().orElseGet(() -> categoriaRepository.save(new Categoria(nombre, esDeVenta, descripcion)));
    }

    private void crear(String nombre, Categoria categoria, int cantidad, String costo, String precio, int minimo) {
        productoService.crear(new ProductoCreateRequest(nombre, categoria.getId(), cantidad, new BigDecimal(costo),
                new BigDecimal(precio), minimo), null);
    }
}
