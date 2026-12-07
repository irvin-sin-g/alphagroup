# Frontend principal de Alpha Group

React y Vite. Aloja el panel central, el inicio de sesión, el registro y el portal de cliente. Incluye clientes, membresías, reservas, Caja y reportes. Consulta el [README general](../README.md) para preparar MySQL, los backends y los proxys locales.

## Comandos

```sh
npm ci
npm run dev
npm run build
npm run lint
```

El servidor de desarrollo escucha en el puerto 5173. Vite reenvía `/servicios-api` al backend principal y `/api` al complementario. El menú y la cabecera de cliente que se definen aquí también se usan en Complementarios. Tras cambiarlos, regenera sus archivos desde la raíz con `node scripts/sync-navigation.mjs`. Consulta la [guía de despliegue](../DEPLOY_COOLIFY.md) para configurar el gateway Nginx.
