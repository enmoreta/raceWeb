// Genera la web a dist/: llegeix data/*.json i els tracks, comprova les dades i escriu una pàgina per a cada cursa i les pàgines generals.
// El CSS el compila després Tailwind (vegeu package.json).
import { readFile, writeFile, mkdir, cp, rm, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { inici, cursa, premisPagina, reglamentPagina, classificacionsPagina, classificacioAnyPagina, organitzacioPagina, noTrobada, urlCursa, urlClassificacio } from "./plantilles.mjs";

const arrel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(arrel, "dist");
const dirTracks = path.join(arrel, "data", "tracks");
const llegir = async (nom) => JSON.parse(await readFile(path.join(arrel, "data", nom), "utf8"));
const existeix = (f) => access(f).then(() => true, () => false);

const edicio = await llegir("edicio.json");
const { productes, curses } = await llegir("curses.json");
const reglament = await llegir("reglament.json");
const organitzacio = await llegir("organitzacio.json");
const classificacions = await llegir("classificacions.json");
// Resultats importats de curses.cat (npm run classificacions); els anys sense fitxer encara no surten
const resultats = [];
for (const { any } of classificacions.anys) {
  const fitxer = path.join(arrel, "data", "classificacions", `${any}.json`);
  if (await existeix(fitxer)) resultats.push(JSON.parse(await readFile(fitxer, "utf8")));
  else console.warn(`Avís: no hi ha data/classificacions/${any}.json (npm run classificacions)`);
}
resultats.sort((a, b) => b.any - a.any);

// Perfil d'un track GPX: punts (km, altitud) reduïts a uns 300 per dibuixar-lo
async function llegirPerfil(fitxer) {
  const xml = await readFile(fitxer, "utf8");
  const punts = [...xml.matchAll(/<trkpt\s+lat="([-\d.]+)"\s+lon="([-\d.]+)"[^>]*>([\s\S]*?)<\/trkpt>/g)]
    .map((m) => ({ lat: +m[1], lon: +m[2], ele: +(m[3].match(/<ele>([-\d.]+)<\/ele>/)?.[1] ?? NaN) }))
    .filter((p) => !Number.isNaN(p.ele));
  if (punts.length < 2) throw new Error(`${path.basename(fitxer)}: no té punts amb altitud`);
  const rad = (g) => (g * Math.PI) / 180;
  const dist = (a, b) => {
    const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  };
  let km = 0;
  const tots = punts.map((p, i) => [(km += i ? dist(punts[i - 1], p) : 0), p.ele]);
  const pas = Math.max(1, Math.floor(tots.length / 300));
  const reduits = tots.filter((_, i) => i % pas === 0 || i === tots.length - 1);
  const eles = tots.map((p) => p[1]);
  return { punts: reduits, totalKm: km, minEle: Math.min(...eles), maxEle: Math.max(...eles) };
}

// Errors que farien una pàgina incoherent: millor aturar la generació que publicar-la
const errors = [];
const avisos = [];
const slugs = new Set();
const perfils = {};
for (const c of curses) {
  const on = `curses.json › ${c.slug ?? "(sense slug)"}`;
  if (!c.slug || !c.nom || !c.dia || !c.sortida || !c.resum) errors.push(`${on}: falta slug, nom, dia, sortida o resum`);
  if (slugs.has(c.slug)) errors.push(`${on}: slug repetit`);
  slugs.add(c.slug);
  if (!edicio.dies.includes(c.dia)) errors.push(`${on}: el dia ${c.dia} no és cap dels dies de l'edició`);
  if (c.web && !/^https?:\/\//.test(c.web)) errors.push(`${on}: l'enllaç «web» ha de començar per https://`);
  if (c.externa) continue;
  for (const camp of ["distanciaKm", "desnivell", "preus", "recollida", "tempsTall", "avituallaments", "edat"])
    if (c[camp] === undefined) errors.push(`${on}: falta ${camp}`);
  for (const a of c.avituallaments ?? []) {
    if (!productes[a.productes]) errors.push(`${on}: l'avituallament del km ${a.km} fa servir la llista «${a.productes}», que no existeix`);
    if (a.km > c.distanciaKm) errors.push(`${on}: avituallament al km ${a.km}, més enllà de la distància (${c.distanciaKm} km)`);
  }
  const darrer = c.avituallaments?.at(-1);
  if (darrer && darrer.km !== c.distanciaKm) errors.push(`${on}: l'avituallament final (km ${darrer.km}) no coincideix amb la distància (${c.distanciaKm} km)`);
  // Una cursa per a menors no pot tenir alcohol als avituallaments
  if (/^D'entre \d+ i 1[0-7] anys/.test(c.edat ?? "") && c.avituallaments?.some((a) => productes[a.productes]?.includes("Cervesa")))
    errors.push(`${on}: és per a menors i té cervesa en algun avituallament`);
  if (c.track) {
    const fitxer = path.join(dirTracks, c.track);
    if (!(await existeix(fitxer))) errors.push(`${on}: no hi ha el track data/tracks/${c.track}`);
    else {
      perfils[c.slug] = await llegirPerfil(fitxer);
      // Si el track i la distància oficial difereixen més d'un 10 %, alguna de les dues no està al dia
      const dif = Math.abs(perfils[c.slug].totalKm - c.distanciaKm) / c.distanciaKm;
      if (dif > 0.1) avisos.push(`${on}: el track fa ${perfils[c.slug].totalKm.toFixed(1)} km i la distància oficial és ${c.distanciaKm} km`);
    }
  }
}
if (errors.length) {
  console.error("No s'ha generat la web. Errors a les dades:\n- " + errors.join("\n- "));
  process.exit(1);
}
for (const a of avisos) console.warn(`Avís: ${a}`);

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(path.join(arrel, "public"), dist, { recursive: true });
await cp(dirTracks, path.join(dist, "tracks"), { recursive: true });

const pagines = {
  "index.html": inici({ edicio, curses }),
  "premis.html": premisPagina({ edicio, curses }),
  "reglament.html": reglamentPagina({ edicio, curses, reglament }),
  "classificacions.html": classificacionsPagina({ edicio, curses, resultats }),
  "organitzacio.html": organitzacioPagina({ edicio, curses, organitzacio }),
};
for (const r of resultats) pagines[urlClassificacio(r.any)] = classificacioAnyPagina({ edicio, curses, resultat: r, anys: resultats.map((x) => x.any) });
for (const c of curses) pagines[urlCursa(c)] = cursa({ edicio, curses, productes, perfil: perfils[c.slug], c });

// Els enllaços a altres webs (inscripcions, xarxes, mapes, curses.cat...) s'obren en una pestanya nova
const pestanyaNova = (html) => html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
for (const [nom, html] of Object.entries(pagines)) await writeFile(path.join(dist, nom), pestanyaNova(html), "utf8");

// GitHub Pages ensenya 404.html a qualsevol adreça que no existeix, també dins de carpetes (/una/altra): cal que els enllaços i les imatges surtin de l'arrel
const desDeLArrel = (html) => html.replace(/ (href|src)="(?!https?:|mailto:|#|\/)/g, ' $1="/');
await writeFile(path.join(dist, "404.html"), pestanyaNova(desDeLArrel(noTrobada({ edicio, curses }))), "utf8");

// Per als cercadors: sitemap.xml amb les pàgines públiques i robots.txt, que diu on és
const web = "https://trail.balcoemporda.cat/";
const mapa = Object.keys(pagines).map((p) => `  <url><loc>${web}${p === "index.html" ? "" : p}</loc></url>`).join("\n");
await writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapa}\n</urlset>\n`, "utf8");
await writeFile(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${web}sitemap.xml\n`, "utf8");

console.log(`Generades ${Object.keys(pagines).length} pàgines a dist/`);
