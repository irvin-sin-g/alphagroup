# Alpha Group - backend complementario

API REST de inventario, citas y guardería (Spring Boot 3, Java 17, MySQL). La identidad y las sesiones pertenecen al backend principal de Irvin.

## Desarrollo local

1. Inicia MySQL local con las bases `alphagroup` (Irvin) y `alphagroup_complementarios` (este backend), o configura `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`.
2. Inicia el backend de Irvin en `http://localhost:8080`.
3. Desde este directorio ejecuta `mvn spring-boot:run`; este backend escucha en `http://localhost:8081`.
4. Inicia `alpha-inventario-front` con `npm run dev` en `http://localhost:5174`.

En desarrollo, Vite proxya `/servicios-api` al backend principal y `/api` al complementario.

## Coolify

Los dos backends se conectan a la misma base MySQL privada de Coolify. Configura en ambos recursos `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` con acceso a la base `default`. `DB_URL` debe tener formato JDBC, por ejemplo:

```text
jdbc:mysql://a0plaa9pjxnw1nzgvfu49lfj:3306/default?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Mexico_City
```

En el backend complementario configura además:

```text
AUTH_API_URL=https://<dominio-api-irvin>/api
ALPHA_CORS_ALLOWED_ORIGINS=https://<dominio-front-complementario>
SESSION_COOKIE_DOMAIN=.<dominio-raiz>
SESSION_COOKIE_SECURE=true
ALPHA_SEED_ENABLED=false
```

En el backend de Irvin configura:

```text
APP_CORS_ALLOWED_ORIGINS=https://<dominio-front-irvin>,https://<dominio-front-complementario>
SESSION_COOKIE_DOMAIN=.<dominio-raiz>
SESSION_COOKIE_SECURE=true
```

Los frontends, APIs y la cookie de sesión deben compartir el mismo dominio raíz para que el navegador envíe la sesión a ambos APIs. Las variables `VITE_API_SERVICIOS`, `VITE_API_COMPLEMENTARIOS`, `VITE_FRONT_SERVICIOS` y `VITE_FRONT_COMPLEMENTARIOS` se configuran en el recurso Coolify del frontend antes de compilar.

## Propiedad de tablas e identidad

- Irvin es el único backend que crea y administra `usuarios`, contraseñas, roles y sesiones.
- El complementario consulta `GET /api/auth/me` del backend principal para validar la sesión. No tiene tabla, repositorio, registro ni contraseñas locales de usuarios.
- `ADMIN`, `RECEPCIONISTA` y `CLIENTE` de Irvin se traducen a los permisos de módulos `GERENTE`, `RECEPCIONISTA` y `USUARIO` del complementario.
- El catálogo principal conserva `productos`; el inventario complementario usa `inventario_productos`. Las tablas restantes de los módulos también tienen nombres separados.
- Las citas y movimientos guardan el identificador y correo de la identidad central como datos de referencia/auditoría, no como una entidad local de autenticación.

Si se despliega sobre una base que ya contiene datos complementarios, haz un respaldo y migra el catálogo de `productos` y las referencias de usuario antes de cambiar el esquema. Hibernate crea la tabla nueva `inventario_productos`, pero no copia automáticamente los datos de la antigua.
