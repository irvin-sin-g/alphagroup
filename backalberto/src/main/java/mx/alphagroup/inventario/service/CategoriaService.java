package mx.alphagroup.inventario.service;

import mx.alphagroup.inventario.dto.CategoriaRequest;
import mx.alphagroup.inventario.dto.CategoriaResponse;
import mx.alphagroup.inventario.entity.Categoria;
import mx.alphagroup.inventario.exception.NegocioException;
import mx.alphagroup.inventario.dto.CategoriaUpdateRequest;
import mx.alphagroup.inventario.repository.CategoriaRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    /** Categorías activas ordenadas alfabéticamente, para poblar los selects del front. */
    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findByActivaTrueOrderByNombreAsc().stream()
                .map(CategoriaResponse::from)
                .toList();
    }

    /** Alta de categoría (tarjeta del inventario). Sin duplicados (case-insensitive). */
    @Transactional
    public CategoriaResponse crear(CategoriaRequest r) {
        String nombre = r.nombre().trim();
        if (nombre.isEmpty()) {
            throw new NegocioException(HttpStatus.BAD_REQUEST, "El nombre de la categoría no puede estar vacío.");
        }
        if (categoriaRepository.existsByNombreIgnoreCase(nombre)) {
            throw new NegocioException(HttpStatus.CONFLICT,
                    "Ya existe una categoría llamada '" + nombre + "' (puede estar dada de baja).");
        }
        boolean esDeVenta = r.esDeVenta() == null || r.esDeVenta();
        String descripcion = limpiar(r.descripcion());
        return CategoriaResponse.from(categoriaRepository.save(new Categoria(nombre, esDeVenta, descripcion)));
    }

    private String limpiar(String texto) {
        return (texto == null || texto.isBlank()) ? null : texto.trim();
    }

    /** Edita nombre y descripción de una categoría activa. Sin nombres duplicados. */
    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaUpdateRequest r) {
        Categoria c = categoriaRepository.findByIdAndActivaTrue(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND,
                        "La categoría " + id + " no existe o fue eliminada."));
        String nombre = r.nombre().trim();
        if (nombre.isEmpty()) {
            throw new NegocioException(HttpStatus.BAD_REQUEST, "El nombre de la categoría no puede estar vacío.");
        }
        if (categoriaRepository.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
            throw new NegocioException(HttpStatus.CONFLICT, "Ya existe otra categoría llamada '" + nombre + "'.");
        }
        c.setNombre(nombre);
        c.setDescripcion(limpiar(r.descripcion()));
        return CategoriaResponse.from(c);
    }

    /** Elimina (baja lógica) una categoría activa; deja de aparecer en los selects. */
    @Transactional
    public void eliminar(Long id) {
        Categoria c = categoriaRepository.findByIdAndActivaTrue(id)
                .orElseThrow(() -> new NegocioException(HttpStatus.NOT_FOUND,
                        "La categoría " + id + " no existe o ya fue eliminada."));
        c.setActiva(false);
    }

}
