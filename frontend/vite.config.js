import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const proxy = {
  "/api": { target: "http://localhost:8080", changeOrigin: true },
  "/planning": { target: "http://localhost:8000", changeOrigin: true, rewrite: path => path.replace(/^\/planning/, "") }
};
export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0", port: 5173, proxy },
  preview: { host: "0.0.0.0", port: 4173, proxy }
});
