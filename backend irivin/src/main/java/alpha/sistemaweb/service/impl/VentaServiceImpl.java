package alpha.sistemaweb.service.impl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import alpha.sistemaweb.dto.DetalleVentaRequest;
import alpha.sistemaweb.dto.DetalleVentaResponse;
import alpha.sistemaweb.dto.VentaRequest;
import alpha.sistemaweb.dto.VentaResponse;
import alpha.sistemaweb.model.DetalleVenta;
import alpha.sistemaweb.model.Producto;
import alpha.sistemaweb.model.Venta;
import alpha.sistemaweb.repository.ProductoRepository;
import alpha.sistemaweb.repository.VentaRepository;
import alpha.sistemaweb.service.VentaService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VentaServiceImpl implements VentaService {

    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;

    @Override
    @Transactional
    public VentaResponse registrar(
            VentaRequest request) {

        Venta venta = Venta.builder()
                .fecha(LocalDateTime.now())
                .metodoPago(request.getMetodoPago())
                .total(0)
                .detalles(new ArrayList<>())
                .build();

        double total = 0;

        for (DetalleVentaRequest item :
                request.getProductos()) {

            Producto producto = productoRepository
                    .findByIdAndActivoTrue(
                            item.getProductoId())
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Uno de los productos no existe o está inactivo"));

            if (item.getCantidad() <= 0) {

                throw new RuntimeException(
                        "La cantidad debe ser mayor a 0");
            }

            double precioUnitario =
                    producto.getPrecio();

            double subtotal =
                    precioUnitario
                            * item.getCantidad();

            DetalleVenta detalle =
                    DetalleVenta.builder()
                            .venta(venta)
                            .producto(producto)
                            .nombreProducto(
                                    producto.getNombre())
                            .cantidad(
                                    item.getCantidad())
                            .precioUnitario(
                                    precioUnitario)
                            .subtotal(subtotal)
                            .build();

            venta.getDetalles().add(detalle);

            total += subtotal;
        }

        venta.setTotal(total);

        Venta guardada =
                ventaRepository.save(venta);

        return convertirAResponse(guardada);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VentaResponse> obtenerTodas() {

        return ventaRepository
                .findAllByOrderByFechaDesc()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public VentaResponse obtenerPorId(Long id) {

        Venta venta = ventaRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Venta no encontrada"));

        return convertirAResponse(venta);
    }

    private VentaResponse convertirAResponse(
            Venta venta) {

        List<DetalleVentaResponse> detalles =
                venta.getDetalles()
                        .stream()
                        .map(this::convertirDetalle)
                        .toList();

        return VentaResponse.builder()
                .id(venta.getId())
                .fecha(venta.getFecha())
                .metodoPago(venta.getMetodoPago())
                .total(venta.getTotal())
                .detalles(detalles)
                .build();
    }

    private DetalleVentaResponse convertirDetalle(
            DetalleVenta detalle) {

        return DetalleVentaResponse.builder()
                .id(detalle.getId())
                .productoId(
                        detalle.getProducto().getId())
                .nombreProducto(
                        detalle.getNombreProducto())
                .cantidad(detalle.getCantidad())
                .precioUnitario(
                        detalle.getPrecioUnitario())
                .subtotal(detalle.getSubtotal())
                .build();
    }
}