import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

interface RootAssetEntry {
  route: string;
  fileName: string;
  sourcePath: string;
  contentType: string;
}

const ROOT_ASSETS: ReadonlyArray<RootAssetEntry> = [
  {
    route: "/og.jpg",
    fileName: "og.jpg",
    sourcePath: fileURLToPath(new URL("./src/assets/og.jpg", import.meta.url)),
    contentType: "image/jpeg",
  },
  {
    route: "/favicon.svg",
    fileName: "favicon.svg",
    sourcePath: fileURLToPath(new URL("./src/assets/favicon.svg", import.meta.url)),
    contentType: "image/svg+xml; charset=utf-8",
  },
  {
    route: "/favicon.png",
    fileName: "favicon.png",
    sourcePath: fileURLToPath(new URL("./src/assets/favicon.png", import.meta.url)),
    contentType: "image/png",
  },
  {
    route: "/apple-touch-icon.png",
    fileName: "apple-touch-icon.png",
    sourcePath: fileURLToPath(new URL("./src/assets/favicon.png", import.meta.url)),
    contentType: "image/png",
  },
];

function attachRootAssetMiddlewares(middlewares: Connect.Server) {
  for (const asset of ROOT_ASSETS) {
    middlewares.use(asset.route, (req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      const bytes = readFileSync(asset.sourcePath);
      res.setHeader("Content-Type", asset.contentType);
      res.setHeader("Content-Length", String(bytes.byteLength));
      res.setHeader("Cache-Control", "public, max-age=3600");
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      res.end(bytes);
    });
  }
}

function rootAssetsPlugin(): Plugin {
  return {
    name: "root-assets-plugin",
    configureServer(server) {
      attachRootAssetMiddlewares(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRootAssetMiddlewares(server.middlewares);
    },
    generateBundle() {
      for (const asset of ROOT_ASSETS) {
        this.emitFile({
          type: "asset",
          fileName: asset.fileName,
          source: readFileSync(asset.sourcePath),
        });
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), rootAssetsPlugin()],
});
