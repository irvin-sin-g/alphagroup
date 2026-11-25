import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiComplementarios = (env.VITE_API_COMPLEMENTARIOS || "http://localhost:8081/api").replace(/\/api\/?$/, "");
  const apiServicios = (env.VITE_API_SERVICIOS || "http://localhost:8080/api").replace(/\/api\/?$/, "");
  return {
    plugins: [react()],
    server: {
      port: Number(env.VITE_DEV_PORT || 5174),
      proxy: {
        "/api": { target: apiComplementarios, changeOrigin: true },
        "/servicios-api": {
          target: apiServicios,
          changeOrigin: true,
          rewrite: (path) => `/api${path.replace(/^\/servicios-api/, "")}`,
        },
      },
    },
  };
});
