
import type { Express } from "express";
import path from "node:path";

export function log(msg: string) {
  console.log(`[express] ${msg}`);
}

// Dev: do nothing (client runs its own Vite server via "npm run dev:client")
export async function setupVite(_app: Express, _server: any) {
  log("Dev mode: external Vite dev server is used (no embedded Vite).");
}

// Prod: serve the client index.html (simple fallback)
export function serveStatic(app: Express) {
  const root = path.resolve(process.cwd(), "client");
  app.use((_req, res) => res.sendFile(path.join(root, "index.html")));
}