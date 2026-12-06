-- Run before enabling the new point of sale, using the shared MySQL schema.
-- Historical detail rows continue referencing productos. New rows reference inventario_productos.
ALTER TABLE detalle_ventas
    MODIFY COLUMN producto_id BIGINT NULL,
    MODIFY COLUMN nombre_producto VARCHAR(120) NOT NULL,
    ADD COLUMN inventario_producto_id BIGINT NULL,
    ADD CONSTRAINT fk_detalle_venta_inventario
        FOREIGN KEY (inventario_producto_id) REFERENCES inventario_productos (id),
    ADD CONSTRAINT ck_detalle_venta_un_producto
        CHECK ((producto_id IS NULL) <> (inventario_producto_id IS NULL));
