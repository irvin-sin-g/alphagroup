package alpha.sistemaweb.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.ProductoRequest;
import alpha.sistemaweb.dto.ProductoResponse;
import alpha.sistemaweb.model.Producto;
import alpha.sistemaweb.repository.ProductoRepository;
import alpha.sistemaweb.service.ProductoService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductoServiceImpl implements ProductoService {

    private final ProductoRepository productoRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ProductoResponse> obtenerTodos() {

        return productoRepository
                .findByActivoTrueOrderByNombreAsc()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProductoResponse obtenerPorId(Long id) {

        Producto producto = productoRepository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Producto no encontrado"));

        return convertirAResponse(producto);
    }

    @Override
    @Transactional
    public ProductoResponse crear(
            ProductoRequest request) {

        String nombre = request.getNombre().trim();

        if (productoRepository
                .existsByNombreIgnoreCaseAndActivoTrue(
                        nombre)) {

            throw new RuntimeException(
                    "Ya existe un producto activo con ese nombre");
        }

        Producto producto = Producto.builder()
                .nombre(nombre)
                .precio(request.getPrecio())
                .descripcion(request.getDescripcion())
                .activo(true)
                .build();

        return convertirAResponse(
                productoRepository.save(producto));
    }

    @Override
    @Transactional
    public ProductoResponse actualizar(
            Long id,
            ProductoRequest request) {

        Producto producto = productoRepository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Producto no encontrado"));

        String nombre = request.getNombre().trim();

        if (productoRepository
                .existsByNombreIgnoreCaseAndActivoTrueAndIdNot(
                        nombre,
                        id)) {

            throw new RuntimeException(
                    "Ya existe un producto activo con ese nombre");
        }

        producto.setNombre(nombre);
        producto.setPrecio(request.getPrecio());
        producto.setDescripcion(
                request.getDescripcion());

        return convertirAResponse(
                productoRepository.save(producto));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {

        Producto producto = productoRepository
                .findByIdAndActivoTrue(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Producto no encontrado"));

        producto.setActivo(false);

        productoRepository.save(producto);
    }

    private ProductoResponse convertirAResponse(
            Producto producto) {

        return ProductoResponse.builder()
                .id(producto.getId())
                .nombre(producto.getNombre())
                .precio(producto.getPrecio())
                .descripcion(producto.getDescripcion())
                .activo(producto.isActivo())
                .build();
    }
}