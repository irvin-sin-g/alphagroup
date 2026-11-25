package alpha.sistemaweb.dto;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteVentasResponse {

    private double ingresos;

    private long ventasRealizadas;

    private double ticketPromedio;

    private long productosVendidos;

    private List<MetodoPago> metodosPago;

    private List<Producto> productos;

    private List<Venta> detalle;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MetodoPago {

        private String metodo;

        private long operaciones;

        private double total;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Producto {

        private String nombre;

        private long cantidad;

        private double ingresos;
    }

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Venta {

        private Long id;

        private LocalDateTime fecha;

        private String metodoPago;

        private long cantidadProductos;

        private double total;
    }
}