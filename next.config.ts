import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

// Para publicar numa subpasta (ex.: GitHub Pages), defina BASE_PATH=/nome-do-repositorio no build.
const basePath = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  reactStrictMode: true,
  devIndicators: false,
  // Libera os endereços deste computador para abrir a prévia em outro aparelho da rede.
  allowedDevOrigins: process.env.NODE_ENV === "development"
    ? ["127.0.0.1", ...Object.values(networkInterfaces()).flatMap(entries =>
        entries?.filter(entry => entry.family === "IPv4" && !entry.internal).map(entry => entry.address) ?? [])]
    : [],
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
