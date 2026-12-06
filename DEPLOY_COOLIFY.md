# Despliegue de Alpha Group en Coolify

## Integración de clientes, inventario y Caja

El panel, el inicio de sesión y el registro se sirven desde Irvin. Los módulos de Complementarios mantienen sus rutas y redirigen a la entrada central cuando hace falta iniciar sesión. La vuelta a un módulo se limita a las rutas de Complementarios configuradas.

El alta de Clientes ahora requiere correo y contraseña inicial. El backend guarda el cliente y su cuenta con rol CLIENTE en una transacción, con contraseña almacenada como hash BCrypt. Para vincular un cliente anterior sin cuenta, entra como administrador, edita su ficha e indica un correo único y una contraseña inicial. También puede completar el registro público si cumple los controles de identidad que ya existen.

Caja consulta los artículos activos que tienen precio de venta positivo en `inventario_productos`. El inventario registra el movimiento `SALIDA_VENTA` y la existencia se descuenta en la misma transacción que guarda la venta. El detalle conserva el nombre y precio al vender. Los tickets históricos siguen referenciando `productos`.

### Auditoría y orden de despliegue

La revisión de solo lectura del 6 de diciembre de 2026 encontró un cliente activo sin cuenta, un producto activo en el catálogo anterior, un detalle histórico y cero productos activos con precio de venta en el inventario actual. La revisión no encontró grupos de correos duplicados entre clientes activos, existencias negativas ni citas asignadas a usuarios inexistentes. Se confirmaron las claves foráneas de usuario a cliente, inventario a categoría, movimiento a inventario y detalle a venta. La identidad de las citas todavía se valida en la aplicación. La ausencia de huérfanos en la auditoría no equivale a una clave foránea.

1. Respaldar el esquema compartido e identificar en Inventario el artículo del catálogo anterior. Registrar el artículo, su precio y la existencia física antes de activar la Caja nueva. El catálogo anterior no registra existencias y no se copia de forma automática.
2. Ejecutar una sola vez [integracion-inventario.sql](backendirvin/db/integracion-inventario.sql) en el esquema MySQL compartido antes de desplegar el backend Irvin. La migración conserva los detalles antiguos, admite la referencia nueva a inventario y exige una única referencia de producto por detalle.
3. Desplegar ambos backends y después ambos frontends. Verificar alta de cliente, Fisioterapia o Maderoterapia con ese cliente, disponibilidad para Caja, una venta con salida de inventario y la lectura de tickets antiguos.

La migración se ensayó en MySQL aislado usando la estructura de producción y datos ficticios. Se comprobó que se conserva el ticket anterior, que el catálogo excluye artículos sin precio y que el stock, el movimiento y la venta se revierten juntos. La migración y el cambio de catálogo siguen pendientes de aplicar en producción.

## Arquitectura

Coolify termina TLS y entrega el tráfico de un único origen HTTPS al Nginx del frontend de Irvin. El frontend de Alberto conserva su propia compilación, su contenedor y su despliegue. Los dos backends siguen siendo aplicaciones independientes y conservan su acceso a MySQL.

| Ruta pública | Destino interno |
| --- | --- |
| `/`, `/login`, `/panel` y demás rutas de servicios | Frontend Irvin, Nginx en 80 |
| `/complementarios/` y rutas hijas | Frontend Alberto, Nginx en 80, con el prefijo intacto |
| `/servicios-api/*` | Backend Irvin en 8080, reescrito a `/api/*` |
| `/api/*` | Backend Alberto en 8081, con la ruta intacta |

Ambos frontends consultan la sesión, inician sesión, registran usuarios según sus formularios existentes y cierran sesión mediante `/servicios-api/auth/*`. Alberto reenvía al backend de Irvin la cookie de sesión que recibió del navegador y consulta `/api/auth/me` del lado servidor. Los roles del frontend Alberto se adaptan como ya hacía su código, de `ADMIN`, `RECEPCIONISTA` y `CLIENTE` a `GERENTE`, `RECEPCIONISTA` y `USUARIO`, respectivamente.

```text
alphagroup/
  DEPLOY_COOLIFY.md
  frontendirvin/
    Dockerfile
    nginx.conf.template
    .dockerignore
    .env.example
    .env.production
    src/
  alpha-inventario-front/
    Dockerfile
    nginx.conf
    .dockerignore
    .env.example
    .env.production
    src/
```

## Aplicaciones y red de Coolify

Crear dos aplicaciones **desde Git** en el mismo servidor y destino Docker que los backends. Las rutas de la tabla suponen que estas carpetas están en la raíz del repositorio. Si GitHub las contiene bajo un directorio adicional, anteponer ese directorio al **Base Directory** de cada aplicación.

| Campo | Frontend Irvin | Frontend Alberto |
| --- | --- | --- |
| Build Pack | Dockerfile | Dockerfile |
| Base Directory | `/frontendirvin` | `/alpha-inventario-front` |
| Dockerfile Location | `/Dockerfile`, relativo al Base Directory | `/Dockerfile`, relativo al Base Directory |
| Ports Exposes | `80` | `80` |
| Ports Mappings | Vacío | Vacío |
| Dominio | Origen público HTTPS, por ejemplo `https://app.example.com` | Vacío. Se accede por el gateway |
| Health check | HTTP `/healthz`, éxito 204 | HTTP `/healthz`, éxito 204 |

Si la interfaz requiere HTTP 200 para el health check, usar `/` en Irvin y `/complementarios/` en Alberto. Configurar el registro DNS del dominio público hacia la VPS y comprobar la emisión del certificado en Coolify. Un único hostname temporal puede servir para la prueba si Coolify lo protege con un certificado válido. Los hostnames actuales de los backends no son parte de la configuración del navegador.

Confirmar en la VPS los alias DNS reales y estables con la configuración o inspección de la red Docker. Validar la resolución y conexión desde el contenedor de Irvin tras un redeploy. Compartir proyecto y entorno en Coolify por sí solo no confirma la conectividad. [Dockerfile en Coolify](https://coolify.io/docs/applications/builds/dockerfile) · [Redes de Coolify](https://coolify.io/docs/core/networking-in-coolify)

### Variables de los frontends

| Variable | Irvin | Alberto | Disponibilidad |
| --- | --- | --- | --- |
| `VITE_API_SERVICIOS` | `/servicios-api` | `/servicios-api` | Buildtime |
| `VITE_API_COMPLEMENTARIOS` | `/api` | `/api` | Buildtime |
| `VITE_FRONT_COMPLEMENTARIOS` | `/complementarios` | `/complementarios` | Buildtime |
| `VITE_FRONT_SERVICIOS` | — | `/` | Buildtime |
| `VITE_CSRF_COOKIE_COMPLEMENTARIOS` | — | `ALBERTO-XSRF-TOKEN` | Buildtime |
| `UPSTREAM_SERVICIOS` | Alias Docker real de Irvin con `:8080` | — | Runtime |
| `UPSTREAM_COMPLEMENTARIOS` | Alias Docker real de Alberto con `:8081` | — | Runtime |
| `UPSTREAM_FRONT_COMPLEMENTARIOS` | Alias Docker real del frontend Alberto con `:80` | — | Runtime |

En Coolify, marcar **Buildtime** para `VITE_*` y **Runtime** para `UPSTREAM_*`. Los Dockerfiles declaran sus propios argumentos, por lo que se puede seleccionar la gestión de argumentos en el Dockerfile si la interfaz ofrece esa opción. Cambiar `VITE_*` requiere reconstruir. Cambiar `UPSTREAM_*` requiere recrear el contenedor para regenerar la plantilla. Los upstreams son valores `host:puerto`, sin esquema ni ruta. Las variables de Vite son públicas en el bundle. [Variables de entorno de Coolify](https://coolify.io/docs/applications/configuration/environment-variables)

El Nginx oficial sustituye las variables `UPSTREAM_*` al arrancar. El gateway usa DNS de Docker y reenvía `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`, `X-Forwarded-Port` y `X-Forwarded-For`. Mantener el puerto del contenedor accesible solo desde la red interna y el proxy de Coolify, que establece el esquema externo. El gateway admite cuerpos de hasta 25 MiB. Spring y los proxies anteriores también deben admitir el tamaño de archivo requerido. Nginx conserva las cookies y los encabezados de respuesta. Los recursos compilados ausentes devuelven 404 y las rutas de React se resuelven a su propio `index.html`. El basename de Alberto se deriva de la base de Vite en producción. [Plantillas de la imagen oficial de Nginx](https://github.com/nginx/docker-nginx/blob/master/entrypoint/20-envsubst-on-templates.sh) · [Proxy HTTP de Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)

## Requisitos de los backends

Los proyectos Spring están en `backendirvin/` y `alpha-inventario-api/`. Los ajustes de CSRF y cookies están en el `SecurityConfig.java` de cada proyecto y en `application.properties` de Irvin. Configurar `SESSION_COOKIE_SECURE=true` para ambos backends en producción.

### Irvin

- Configurar `SESSION_COOKIE_SECURE=true` y omitir `SESSION_COOKIE_DOMAIN` para una cookie limitada al host público. Confirmar que una variable vacía tampoco produce un atributo `Domain` defectuoso. En la configuración de sesión Spring Boot, la cookie central debe tener `Path=/`, `HttpOnly`, `Secure` y `SameSite=Lax` para que se envíe a ambos prefijos. Si la aplicación usa el contenedor servlet y controla el path con propiedades estándar, revisar `server.servlet.session.cookie.path`.
- En la configuración de CORS, usar el origen HTTPS exacto en `APP_CORS_ALLOWED_ORIGINS` cuando se evalúe el encabezado `Origin`. Conservar otros orígenes autorizados que todavía se utilicen. Para tráfico detrás de Coolify y Nginx, comprobar la estrategia de encabezados reenviados de Spring Boot, por ejemplo `server.forward-headers-strategy=framework` si corresponde al servidor. Las APIs deben responder con sus contratos JSON y los estados HTTP previstos detrás del gateway.
- En el bean `SecurityFilterChain`, comprobar el repositorio CSRF y el controlador existente de `GET /api/auth/csrf`. Debe materializar el token y emitir `XSRF-TOKEN` con `Path=/`, accesible por JavaScript, sin `Domain` interno, con `Secure` y `SameSite=Lax` en HTTPS. Mantener su respuesta JSON con `token` en el formato que valida el encabezado `X-XSRF-TOKEN` para el cliente fetch de Alberto. Axios usa el valor de la cookie. Si usan un manejador XOR, confirmar que la cookie y la respuesta JSON sean compatibles con el manejador SPA que valida el encabezado. Irvin vuelve a consultar el token si falta antes de una escritura, por ejemplo después de que Spring lo invalide al autenticar.
- Confirmar que logout invalida la sesión del servidor y que la eliminación de la cookie coincide en nombre, dominio y path con la emisión. Confirmar que `GET /api/auth/me` refleja inmediatamente el cierre.

### Alberto

- Configurar `AUTH_API_URL` con el destino privado alcanzable del backend Irvin en 8080. Usar `http://<alias-privado-irvin>:8080/api`. El cliente agrega `/auth/me` a ese valor. La petición efectiva del filtro debe ser `GET /api/auth/me` en Irvin sin prefijos duplicados y con la cookie original. Conservar la validación de roles del backend y los códigos 401/403.
- Usar el origen HTTPS exacto en `ALPHA_CORS_ALLOWED_ORIGINS` cuando proceda y mantener `ALPHA_SEED_ENABLED=false` en producción. Si un flujo necesita generar sesión propia, asignarle un nombre distinto al de Irvin y conservar el reenvío de la cookie central. Los conjuntos de cookies de ambos backends deben poder coexistir.
- En el bean `SecurityFilterChain` o donde se declare el repositorio CSRF de Alberto, configurar su `CookieCsrfTokenRepository` con nombre **`ALBERTO-XSRF-TOKEN`**, encabezado `X-XSRF-TOKEN`, `Path=/`, acceso desde JavaScript y dominio limitado al host. Usar `Secure` y `SameSite=Lax` para HTTPS. Alinear el manejador CSRF de SPA con el token sin máscara leído de la cookie. Hacer que el filtro materialice el token diferido durante los **GET autenticados existentes** de productos, guardería y citas, entre otros. Estos módulos consultan datos antes de ofrecer escrituras. Probar la primera escritura tras login y tras borrar la cookie de Alberto. No se añadió un endpoint CSRF supuesto para Alberto.
- Este cambio coordinado es necesario si Alberto sigue emitiendo `XSRF-TOKEN`. Dos cookies homónimas pueden sobrescribirse, y limitar su path a `/api` impediría leer el token desde `/complementarios/`. El frontend de Alberto solo usa su cookie para mutaciones propias. Para autenticación pide un token fresco directamente a Irvin; el valor se usa en esa solicitud.

En desarrollo HTTP con ambos proyectos en `localhost`, los puertos 5173 y 5174 pueden compartir cookies de host. Arrancar cada proyecto con `npm ci` y `npm run dev`. Los proxys Vite apuntan por defecto a `http://localhost:8080` y `http://localhost:8081`. Para cambiarlos, usar `DEV_UPSTREAM_SERVICIOS` y `DEV_UPSTREAM_COMPLEMENTARIOS` en el archivo de entorno de desarrollo. Mantener `Secure` según el esquema local, habilitar los orígenes locales si se validan y usar el nombre separado de CSRF en Alberto también en dev. Usar el mismo hostname en ambos frontends durante la prueba. [Spring Security y CSRF para SPA](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)

## Orden de despliegue y verificación

1. Registrar los despliegues e imágenes vigentes de las cuatro aplicaciones y guardar sus configuraciones de red, dominios y variables. Preparar el dominio HTTPS y los alias internos.
2. Preparar y desplegar las configuraciones Spring coordinadas, primero Irvin y después Alberto. Si un frontend antiguo depende de la cookie previa de Alberto, coordinar el cambio de ese par en la misma ventana.
3. Desplegar el frontend de Alberto sin dominio público y verificar por la red interna que `/healthz` devuelve 204 y que `/complementarios/panel` devuelve el HTML correcto.
4. Desplegar el frontend de Irvin con las variables Runtime apuntando a los tres destinos. Confirmar que Coolify publica HTTPS para ese contenedor y que `/healthz` responde.
5. En un navegador limpio, abrir una ruta protegida directa en cada frontend. Verificar la redirección a su formulario y el retorno a la ruta solicitada después de iniciar sesión. En la pestaña de red, confirmar que login y `me` se dirigen a `/servicios-api/auth/` y que no hay `/api/api`.
6. Con sesión iniciada, navegar entre los dos frontends usando los enlaces existentes y recargar una ruta protegida de cada uno. Comprobar roles con cuentas de prueba autorizadas, incluidas `ADMIN`, `RECEPCIONISTA` y `CLIENTE`. Verificar el retorno de complementarios al sitio de servicios y el enlace **Mis citas** del portal del cliente.
7. En un entorno de pruebas con datos autorizados, verificar una primera escritura en cada backend, una foto de cliente o instructor, una credencial, un ticket y un reporte. Inspeccionar la cookie de sesión y las dos cookies CSRF por nombre, dominio, path y atributos, sin copiar sus valores. Cerrar sesión desde cada frontend y comprobar que una nueva carga de una ruta protegida del otro exige autenticación.
8. Tras validar, decidir si los dominios públicos temporales de los backends deben seguir expuestos. El gateway usa acceso interno. Confirmar antes las integraciones externas que aún dependan de esos dominios.

### Diagnóstico

| Síntoma | Comprobación |
| --- | --- |
| 401 | Revisar primero `/servicios-api/auth/me` en el origen público. Si funciona y falla `/api/*`, revisar el encabezado Cookie que reenvía el filtro de Alberto, el destino de `AUTH_API_URL` y la resolución interna. |
| 403 al escribir | Identificar qué API respondió. Revisar si existe la cookie CSRF correspondiente, si se materializó en el GET, si el encabezado coincide y si el manejador valida su formato. Distinguir un fallo CSRF de una denegación por rol. |
| 404 o JS servido como HTML | Verificar Base Directory, prefijo `/complementarios/`, asset requests y el `/api` que recibe Spring. El gateway solo reescribe `/servicios-api/`. |
| 502 | Revisar los tres upstreams, la red Docker, alias y puertos. Abrir los logs del gateway y comprobar la conectividad interna después de cambios de contenedor. |
| CORS o contenido mixto | Buscar llamadas directas a otro dominio en DevTools. Las variables frontend de producción contienen rutas relativas. Si Spring evalúa `Origin`, cotejar el origen HTTPS permitido y los encabezados reenviados. |
| Cookies ausentes o duplicadas | Revisar mensajes de rechazo de `Set-Cookie`, TLS, `Domain`, `Path`, `SameSite` y nombres. Eliminar cookies antiguas del host de prueba al cambiar configuraciones. |
| 413 | Revisar el límite en cada proxy y los límites multipart de Spring. El gateway parte de 25 MiB. |

### Reversión

Si falla la verificación, volver a las imágenes o revisiones anteriores en Coolify y restaurar el dominio, los upstreams y las variables registrados. Si cambia el contrato CSRF de Alberto, revertir frontend y backend correspondientes como pareja. Si se modificó el nombre, path o dominio de cookies, limpiar las cookies obsoletas del host una vez restaurada la configuración. Confirmar nuevamente `me`, navegación y logout en el despliegue recuperado.
