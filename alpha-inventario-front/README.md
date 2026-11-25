# ALPHA GROUP — Front (React + Vite)

Frontend del módulo de inventario. Consume la API Spring Boot del proyecto hermano
(`alpha-inventario-api`) y **no toca la base de datos directamente**: todo pasa por HTTP/JSON.

## Requisitos

- Node.js 18+ (https://nodejs.org)
- La API del back corriendo en `http://localhost:8080` (`mvn spring-boot:run` en el otro proyecto)

## Cómo correrlo

```bash
cd alpha-inventario-front
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
```

El proxy de desarrollo de Vite (`vite.config.js`) redirige `/api/**` al back en el 8080,
así que no hay problemas de CORS mientras desarrollas.

## Usuarios de demostración

| Usuario     | Contraseña      | Rol           | Ve |
|-------------|-----------------|---------------|-----|
| `gerente`   | `Gerente123*`   | GERENTE       | Inventario, Reportes, Ventas (todas) |
| `recepcion` | `Recepcion123*` | RECEPCIONISTA | Ventas (solo las suyas) |

## Estructura

```
src/
  api.js            Cliente HTTP: Basic Auth + manejo de errores JSON del back
  formato.js        Moneda (MXN), fechas y horas
  sesionGlobal.js   Puente para cerrar sesión desde un 401
  context/          Sesión (sessionStorage + validación /api/auth/me)
  components/       Layout, Modal, Toasts
  pages/            Login, Inventario, Ventas, Reportes
  styles.css        Sistema de diseño (variables CSS en :root)
```

## Roles y rutas

| Ruta | GERENTE | RECEPCIONISTA |
|---|---|---|
| `/inventario` | ✅ CRUD + entradas/mermas | ❌ redirige |
| `/ventas` | ✅ consulta | ✅ registra y consulta |
| `/reportes` | ✅ | ❌ redirige |

## Evolucionar el diseño

Los colores, bordes y sombras viven en variables CSS al inicio de `src/styles.css`
(`--color-primario`, `--color-acento`, …). Cambia esas variables y toda la app se ajusta.

## Build para producción

```bash
npm run build    # genera dist/
```
Para servirlo desde el propio Spring Boot, copia el contenido de `dist/` a
`src/main/resources/static` del back (o sirve el `dist/` desde Nginx/Node aparte).
