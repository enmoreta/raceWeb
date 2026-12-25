// Servidor local per provar dist/ (només per a desenvolupament): http://localhost:5180
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Per defecte serveix dist/; amb un argument, aquella carpeta del projecte (p. ex. "." per veure propostes/logos.html)
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", process.argv[2] ?? "dist");
const tipus = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const port = Number(process.env.PORT ?? 5180);

createServer(async (req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  const fitxer = path.join(dist, path.normalize(ruta));
  if (!fitxer.startsWith(dist)) return res.writeHead(403).end();
  try {
    const cos = await readFile(fitxer);
    res.writeHead(200, { "content-type": tipus[path.extname(fitxer)] ?? "application/octet-stream" }).end(cos);
  } catch {
    // Com GitHub Pages: el que no existeix ensenya 404.html
    const cos = await readFile(path.join(dist, "404.html")).catch(() => "No trobat");
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end(cos);
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
