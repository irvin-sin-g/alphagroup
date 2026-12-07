# API complementaria de Alpha Group

Spring Boot, Java 17 y MySQL. Administra inventario, guardería, fisioterapia, maderoterapia y reportes de inventario. Escucha en el puerto 8081 por defecto.

```sh
mvn spring-boot:run
mvn -Dtest=ProductoServiceTest test
```

Usa el mismo **esquema MySQL** que Irvin. Configura `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME` y `DB_PASSWORD` según el [README general](../README.md). Arranca primero el backend principal. `AUTH_API_URL` apunta a su base `/api`; este servicio le agrega `/auth/me` y reenvía la cookie de sesión. `ALPHA_SEED_ENABLED` permite habilitar el catálogo de prueba en un entorno aislado. Su valor por defecto es `false`.

El inventario conserva el precio de venta opcional por producto. Los artículos activos con precio positivo aparecen en Caja. La cookie CSRF `ALBERTO-XSRF-TOKEN` protege las escrituras de este backend. En una instalación local, la interfaz OpenAPI está en `/swagger-ui.html`. Consulta la [guía de despliegue](../DEPLOY_COOLIFY.md) para la configuración de red y cookies.
