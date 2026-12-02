import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiComplementarios = env.DEV_UPSTREAM_COMPLEMENTARIOS || "http://localhost:8081";
  const apiServicios = env.DEV_UPSTREAM_SERVICIOS || "http://localhost:8080";
  return {
    base: mode === "development" ? "/" : "/complementarios/",
    plugins: [react()],
    server: {
      port: Number(env.VITE_DEV_PORT || 5174),
      strictPort: true,
      proxy: {
        "/api": { target: apiComplementarios, changeOrigin: true },
        "/servicios-api": {
          target: apiServicios,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/servicios-api(?=\/|$)/, "/api"),
        },
      },
    },
  };
});
