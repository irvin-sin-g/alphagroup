# Backend principal de Alpha Group

Spring Boot, Java 21 y MySQL. Administra usuarios, sesiones, clientes, membresías, reservas, ventas y reportes. Su API local escucha en el puerto 8080 y sirve las rutas bajo `/api`.

Usa el [README general](../README.md) para configurar las variables de MySQL y las cuentas iniciales. Desde esta carpeta puedes ejecutar:

```sh
mvn spring-boot:run
mvn -Dtest=ClienteServiceImplTest,VentaServiceImplTest test
```

El alta de un cliente desde el panel crea la ficha y su cuenta central en una transacción. Caja lee el catálogo de Inventario y registra la venta y el movimiento de salida juntos. Los tickets conservan el nombre y precio históricos.

Si actualizas una base de una versión anterior, consulta la [guía de despliegue](../DEPLOY_COOLIFY.md) y la [migración de Caja](db/integracion-inventario.sql).
