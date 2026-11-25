package alpha.sistemaweb.service;

import java.util.List;

import alpha.sistemaweb.dto.ProductoRequest;
import alpha.sistemaweb.dto.ProductoResponse;

public interface ProductoService {

    List<ProductoResponse> obtenerTodos();

    ProductoResponse obtenerPorId(Long id);

    ProductoResponse crear(ProductoRequest request);

    ProductoResponse actualizar(
            Long id,
            ProductoRequest request);

    void eliminar(Long id);
}