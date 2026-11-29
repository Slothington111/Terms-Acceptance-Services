import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    rollupOptions: { input: { sidepanel: "sidepanel.html" } }
  }
});
