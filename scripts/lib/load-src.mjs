// Loads modules from src/ in Node the way the app does (the "@/" alias and
// extension-less imports), without a dev server or a browser.
import { createServer } from "vite";

export async function loadSrc(paths) {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: "custom",
    logLevel: "error",
  });
  try {
    return await Promise.all(paths.map((p) => server.ssrLoadModule(p)));
  } finally {
    await server.close();
  }
}
