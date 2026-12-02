import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const ogAssetPath = fileURLToPath(new URL("./src/assets/og.png", import.meta.url));

function attachOgMiddleware(middlewares: Connect.Server) {
  middlewares.use("/og.png", (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      next();
      return;
    }
    const bytes = readFileSync(ogAssetPath);
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", String(bytes.byteLength));
    res.setHeader("Cache-Control", "public, max-age=3600");
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(bytes);
  });
}

function ogAssetPlugin(): Plugin {
  return {
    name: "og-asset-plugin",
    configureServer(server) {
      attachOgMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachOgMiddleware(server.middlewares);
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "og.png",
        source: readFileSync(ogAssetPath),
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), ogAssetPlugin()],
});
