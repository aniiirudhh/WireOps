import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { visualizer } from "rollup-plugin-visualizer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const basePath = process.env["VITE_BASE_PATH"] ?? "/";

export default defineConfig(({ mode }) => ({
  base: basePath,
  server: process.env["PORT"] ? { port: Number(process.env["PORT"]), strictPort: true } : {},
  plugins: [
    react(),
    tailwindcss(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (process.env["ANALYZE"] === "true" &&
      visualizer({
        open: true,
        filename: "dist/bundle-stats.html",
        gzipSize: true,
        brotliSize: true
      })) as any
  ].filter(Boolean),
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".json"],
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  },
  esbuild: {
    // Strip console/debugger from production bundles; source keeps error logging.
    drop: mode === "production" ? ["console", "debugger"] : []
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/recharts/")) {
            return "vendor-charts";
          }
          if (
            id.includes("/node_modules/clsx/") ||
            id.includes("/node_modules/tailwind-merge/") ||
            id.includes("/node_modules/class-variance-authority/")
          ) {
            return "vendor-utils";
          }
          if (id.includes("/node_modules/@xyflow/") || id.includes("/node_modules/d3-")) {
            return "vendor-flow";
          }
          if (id.includes("/node_modules/react/") || id.includes("/node_modules/react-dom/")) {
            return "vendor-react";
          }
          if (id.includes("/node_modules/framer-motion/")) {
            return "vendor-motion";
          }
          if (id.includes("/node_modules/@xyflow/")) {
            return "vendor-flow";
          }
          if (id.includes("/node_modules/dexie/")) {
            return "vendor-db";
          }
          if (id.includes("/node_modules/react-router/") || id.includes("/node_modules/react-router-dom/")) {
            return "vendor-router";
          }
          if (id.includes("/node_modules/zustand/") || id.includes("/node_modules/zod/")) {
            return "vendor-state";
          }
        }
      }
    }
  }
}));
