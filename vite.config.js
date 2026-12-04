import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from https://rowansugden.github.io/trip-tracker/
export default defineConfig({
  plugins: [react()],
  base: "/trip-tracker/",
  // mapbox-gl alone is ~1.7 MB; one bundle is fine for a single-map site.
  build: { chunkSizeWarningLimit: 2500 },
});
