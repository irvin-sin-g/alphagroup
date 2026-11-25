# alphagroup

Repositorio de integración para desplegar los tres componentes del sistema:

- `alpha-inventario-front/`: frontend complementario.
- `alpha-inventario-api/`: backend complementario de inventario.
- `backend irivin/`: backend principal, responsable de autenticación y sesiones.

## Despliegue

Configura las variables de entorno de cada servicio en Coolify. No subas archivos `.env`, contraseñas ni URLs internas de la base de datos. El frontend debe usar las URLs públicas de las APIs y los backends deben compartir la configuración de conexión a la base de datos según las variables definidas en cada aplicación.
