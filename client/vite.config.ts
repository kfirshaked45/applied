import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In dev, the client calls /api/... and Vite forwards it to Express,
    // so both run on one origin and cookies just work.
    proxy: { "/api": "http://localhost:3001" },
  },
});
