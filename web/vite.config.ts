import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// En desarrollo, /api va directo a los servicios de VANTS (en producción lo resuelve el Worker).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5174 },
});
