# Frontend complementario de Alpha Group

React y Vite para inventario, guardería, citas y reportes de inventario. Comparte el acceso y la navegación del frontend principal. El usuario entra desde su panel y regresa al módulo solicitado tras autenticarse.

```sh
npm ci
npm run dev
npm run build
```

El servidor de desarrollo usa el puerto 5174. En producción, el gateway lo sirve bajo `/complementarios/`. Mantén ambas aplicaciones de desarrollo bajo `localhost` y consulta el [README general](../README.md) para arrancar las APIs.

Los layouts y estilos de navegación generados se actualizan desde la fuente de Irvin con `node scripts/sync-navigation.mjs` en la raíz. Haz los cambios de navegación en Irvin y luego ejecuta el script. Consulta la [guía de despliegue](../DEPLOY_COOLIFY.md) para configurar la URL base y la red.
