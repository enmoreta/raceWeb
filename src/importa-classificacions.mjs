// Descarrega de curses.cat les classificacions de data/classificacions.json i les desa a data/classificacions/AAAA.json.
// Ús: npm run classificacions          (només els anys que encara no tenen fitxer)
//     npm run classificacions -- 2027  (torna a descarregar aquests anys)
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const arrel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirSortida = path.join(arrel, "data", "classificacions");
const config = JSON.parse(await readFile(path.join(arrel, "data", "classificacions.json"), "utf8"));
const forcats = process.argv.slice(2).map(Number);
const existeix = (f) => access(f).then(() => true, () => false);

// Noms de distància de curses.cat → slug de data/curses.json
const slugs = { EXPRES: "expres", EXPRESS: "expres", MARXA: "marxa", MINI: "mini", TRAIL: "trail", VERTICAL: "vertical", KIDS: "infantil" };

const entitats = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const text = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#\d+|#x[\da-f]+|\w+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : (entitats[e.toLowerCase()] ?? m)
    )
    .replace(/\\'/g, "'")
    .replace(/\s+/g, " ")
    .trim();

async function baixa(url) {
  const r = await fetch(url, { headers: { "user-agent": "classificacions-balco-emporda/1.0" } });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

function llegeixTaula(html) {
  const capcalera = [...(html.match(/<thead[\s\S]*?<\/thead>/)?.[0] ?? "").matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => text(m[1]));
  const col = (nom) => capcalera.indexOf(nom);
  const cos = html.match(/<tbody[\s\S]*?<\/tbody>/)?.[0] ?? "";
  return [...cos.matchAll(/<tr[\s\S]*?<\/tr>/g)].map((fila) => {
    const cel = [...fila[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
    const v = (nom) => (col(nom) >= 0 ? text(cel[col(nom)] ?? "") : "");
    // La cel·la del participant porta el nom i, a sota, el club: només en volem el nom
    const participant = cel[col("Participant")] ?? "";
    const nom = text(participant.match(/class="fw-semibold"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? participant);
    const sexe = v("Sexe");
    // "VETERÀ · 6": categoria i posició dins la categoria (0 vol dir que no en té)
    const [cat, posCat] = v("Cat.").split(/\s*·\s*/);
    return {
      pos: +v("Pos.") || null,
      nom,
      temps: v("Temps").replace(/^(\d:)/, "0$1"),
      sexe: sexe.startsWith("F") ? "F" : sexe.startsWith("M") ? "M" : "",
      posSexe: +v("P. sexe") || null,
      cat: cat ?? "",
      posCat: +posCat || null,
      club: v("Club"),
    };
  });
}

await mkdir(dirSortida, { recursive: true });
for (const { any, url } of config.anys) {
  const fitxer = path.join(dirSortida, `${any}.json`);
  if ((await existeix(fitxer)) && !forcats.includes(any)) continue;
  const portada = await baixa(url);
  const base = url.split("?")[0];
  const codi = new URL(url).searchParams.get("url");
  // Una pestanya per distància: <a href="classifica.php?tipus=gN&url=...">NOM</a>
  const distancies = new Map();
  for (const m of portada.matchAll(/<a[^>]+href="[^"]*tipus=(g\d+)&(?:amp;)?url=[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
    const nom = text(m[2]).toUpperCase();
    if (nom !== "GENERAL" && !distancies.has(m[1])) distancies.set(m[1], nom);
  }
  const curses = [];
  for (const [tipus, nom] of distancies) {
    const files = llegeixTaula(await baixa(`${base}?tipus=${tipus}&url=${codi}`));
    const slug = slugs[nom] ?? nom.toLowerCase();
    curses.push({ slug, nom, files });
    console.log(`${any} ${nom}: ${files.length} participants`);
  }
  await writeFile(fitxer, JSON.stringify({ any, font: url, curses }, null, 1) + "\n", "utf8");
}
console.log("Fet.");
