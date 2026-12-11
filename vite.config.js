import { defineConfig } from "vite";

// No GitHub Pages o site fica em /amigo-secreto/; no `npm run dev`, na raiz.
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/amigo-secreto/" : "/",
}));
