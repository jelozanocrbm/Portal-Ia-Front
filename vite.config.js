import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  // amazon-cognito-identity-js usa `global` (Node); en el navegador equivale a globalThis.
  define: { global: "globalThis" },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
    }
  },
  server: { port: 5173 },
  test: {
    globals: true,
    include: ["src/**/*.{test,spec}.js"],
    environment: "jsdom"
  }
});
