import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        // ⛔ Do NOT rewrite paths — we want /api/... intact
      },
    },
  },
  optimizeDeps: {
    include: ["prop-types"], // ✅ Force pre-bundle prop-types
    exclude: ["@tabler/icons-react"], // ✅ Keep your existing exclusion
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true, // ✅ Handle CJS+ESM safely
    },
  },
});
