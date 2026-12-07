# Alpha Group

Sistema web de gestión para Alpha Group. Reúne clientes y membresías, reservas de pádel y clases, punto de venta, inventario, guardería y citas de fisioterapia y maderoterapia.

## Mapa del repositorio

| Proyecto | Tecnología | Responsabilidad |
| --- | --- | --- |
| [frontendirvin](frontendirvin/) | React, Vite | Panel principal, inicio de sesión, registro, portal de cliente y operación de Servicios |
| [backendirvin](backendirvin/) | Java 21, Spring Boot | Usuarios, sesiones, clientes, membresías, reservas, Caja y reportes |
| [alpha-inventario-front](alpha-inventario-front/) | React, Vite | Inventario, guardería, citas y reportes complementarios |
| [alpha-inventario-api](alpha-inventario-api/) | Java 17, Spring Boot | API de los módulos complementarios |

## Arquitectura

Irvin administra la identidad y las sesiones HTTP. Alberto valida la sesión con Irvin. En despliegue, las cuatro aplicaciones comparten un origen HTTPS mediante el gateway Nginx del frontend principal.

| Ruta en el gateway | Destino |
| --- | --- |
| `/`, `/login`, `/registro`, `/panel` | Frontend principal |
| `/complementarios/*` | Frontend complementario |
| `/servicios-api/*` | Backend principal, con el prefijo interno `/api` |
| `/api/*` | Backend complementario |

Los dos backends usan **el mismo esquema MySQL**. Inventario mantiene el catálogo, los precios y las existencias. Caja ofrece artículos activos con precio positivo y guarda la venta, el descuento y el movimiento de inventario en una sola transacción. Los tickets guardan el nombre y precio que tenían al venderse.

Los roles centrales son `ADMIN`, `RECEPCIONISTA` y `CLIENTE`. Complementarios usa internamente `GERENTE`, `RECEPCIONISTA` y `USUARIO`, respectivamente. El menú toma como base el frontend principal.

## Desarrollo local

Necesitas Git, MySQL, Node.js **22.12+** y npm. Para los backends puedes usar JDK 21 y Maven 3.9 en ambos proyectos. El backend complementario compila con objetivo Java 17.

1. Crea un esquema MySQL **de desarrollo** y un usuario con permisos sobre ese esquema. Define las variables siguientes en las terminales de ambos backends. Sus nombres coinciden con `application.properties`.
2. Arranca Irvin y luego Alberto, cada uno en su terminal. Para la cuenta administrativa inicial de la base local, define `ALPHA_ADMIN_PASSWORD` antes del primer arranque. Si necesitas probar recepción, define también `ALPHA_RECEPCION_PASSWORD`. Introduce los valores solo en tu entorno local. El inicializador de cuentas no reemplaza contraseñas de cuentas que ya existen.
3. Desde cada frontend ejecuta `npm ci` y `npm run dev`. Abre Irvin en el puerto **5173** y accede a Complementarios desde su menú. Mantén el hostname `localhost` en los dos frontends para compartir cookies en desarrollo.

| Variable | Uso local |
| --- | --- |
| `DB_HOST`, `DB_PORT` | Host y puerto de MySQL. Normalmente `localhost` y `3306` |
| `DB_NAME` | El mismo esquema local para ambos servicios |
| `DB_USERNAME`, `DB_PASSWORD` | Credenciales del usuario MySQL de desarrollo |
| `AUTH_API_URL` | Solo Alberto. Por defecto `http://localhost:8080/api` |
| `SESSION_COOKIE_SECURE` | `false` para desarrollo HTTP. Omite `SESSION_COOKIE_DOMAIN` |

| Terminal | Comando desde el directorio indicado | Puerto |
| --- | --- | --- |
| `backendirvin` | `mvn spring-boot:run` | 8080 |
| `alpha-inventario-api` | `mvn spring-boot:run` | 8081 |
| `frontendirvin` | `npm ci` y `npm run dev` | 5173 |
| `alpha-inventario-front` | `npm ci` y `npm run dev` | 5174 |

Vite configura los proxys locales de ambas APIs. Si necesitas puertos o destinos distintos, usa `DEV_UPSTREAM_SERVICIOS` y `DEV_UPSTREAM_COMPLEMENTARIOS` en archivos locales de Vite. Para el acceso cruzado, revisa además `VITE_FRONT_SERVICIOS` y `VITE_FRONT_COMPLEMENTARIOS`.

## Verificación y mantenimiento

- Frontends. Ejecuta `npm run build` en cada proyecto. El frontend principal también ofrece `npm run lint`.
- Backend principal. Desde `backendirvin`, ejecuta `mvn -Dtest=ClienteServiceImplTest,VentaServiceImplTest test`.
- Backend complementario. Desde `alpha-inventario-api`, ejecuta `mvn -Dtest=ProductoServiceTest test`.
- Navegación compartida. Tras modificar los menús, layouts o sus estilos en Irvin, ejecuta `node scripts/sync-navigation.mjs` desde la raíz. Usa `node scripts/sync-navigation.mjs --check` para comprobar los archivos generados. Instala primero las dependencias del frontend principal.
- Despliegue y migraciones. Consulta la [guía de Coolify](DEPLOY_COOLIFY.md) antes de actualizar una base existente. La migración de Caja conserva las referencias históricas y no arrastra existencias del catálogo anterior.

Mantén credenciales, archivos `.env` locales, copias de base de datos y datos de clientes fuera de Git. Usa cuentas y datos ficticios al compartir ejemplos o evidencias de pruebas.
