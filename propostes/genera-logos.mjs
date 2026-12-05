// Genera propostes/logos.html amb les propostes de logo de la cursa i un SVG per proposta (propostes/logo-*.svg).
// La proposta B fa servir el perfil real de la Trail (data/tracks/trail.gpx).
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const xml = await readFile(path.join(dir, "..", "data", "tracks", "trail.gpx"), "utf8");
const punts = [...xml.matchAll(/<trkpt\s+lat="([-\d.]+)"\s+lon="([-\d.]+)"[^>]*>([\s\S]*?)<\/trkpt>/g)].map((m) => ({
  lat: +m[1], lon: +m[2], ele: +(m[3].match(/<ele>([-\d.]+)<\/ele>/)?.[1] ?? 0),
}));
const rad = (g) => (g * Math.PI) / 180;
let km = 0;
const perfil = punts.map((p, i) => {
  if (i) {
    const a = punts[i - 1];
    const h = Math.sin(rad(p.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(p.lat)) * Math.sin(rad(p.lon - a.lon) / 2) ** 2;
    km += 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  return [km, p.ele];
});
// Perfil suavitzat i reduït a 120 punts, dins d'una caixa x0..x1, y0..y1
function camiPerfil(x0, x1, y0, y1) {
  const n = 120, total = perfil.at(-1)[0];
  const maxE = Math.max(...perfil.map((p) => p[1])), minE = Math.min(...perfil.map((p) => p[1]));
  const mostres = [];
  for (let i = 0; i <= n; i++) {
    const k = (i / n) * total;
    const prop = perfil.filter((p) => Math.abs(p[0] - k) < total / n);
    mostres.push(prop.reduce((s, p) => s + p[1], 0) / prop.length);
  }
  return mostres.map((e, i) => `${i ? "L" : "M"}${(x0 + (i / n) * (x1 - x0)).toFixed(1)} ${(y1 - ((e - minE) / (maxE - minE)) * (y1 - y0)).toFixed(1)}`).join(" ");
}

const font = `font-family="'Segoe UI Variable Display','Segoe UI',system-ui,sans-serif"`;
const verd = "#1d372d", verdMig = "#468064", terra = "#c85a27", crema = "#faf8f5", mar = "#3b82a6";

const logos = [
  {
    id: "a-balco",
    nom: "A · El Balcó",
    idea: "Insígnia rodona com la de l'associació: la serra de Verdera amb el castell de Sant Salvador al cim, el camí que s'hi enfila i el mar de fons. El nom envolta el cercle, com un segell de cursa de muntanya.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs><path id="a-dalt" d="M30 100 A70 70 0 0 1 170 100"/><path id="a-baix" d="M24 100 A76 76 0 0 0 176 100"/></defs>
  <circle cx="100" cy="100" r="96" fill="${verd}"/>
  <circle cx="100" cy="100" r="58" fill="${crema}"/>
  <clipPath id="a-clip"><circle cx="100" cy="100" r="58"/></clipPath>
  <g clip-path="url(#a-clip)">
    <circle cx="128" cy="78" r="11" fill="${terra}" opacity=".9"/>
    <rect x="40" y="112" width="120" height="50" fill="${mar}" opacity=".35"/>
    <path d="M40 132 L70 104 L84 112 L104 82 L112 86 L118 78 L124 86 L160 118 L160 160 L40 160 Z" fill="${verdMig}"/>
    <path d="M110 86 h4 v-5 h2 v5 h3 v-7 h2 v7 h3 v4 h-14 Z" fill="${verd}"/>
    <path d="M40 150 L68 124 L90 132 L118 104 L160 138 L160 160 L40 160 Z" fill="${verd}"/>
    <path d="M58 158 C74 146 70 138 88 134 S108 120 116 92" fill="none" stroke="${terra}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>
  </g>
  <text ${font} font-size="15" font-weight="800" fill="${crema}" letter-spacing="2"><textPath href="#a-dalt" startOffset="50%" text-anchor="middle">TRAIL BALCÓ</textPath></text>
  <text ${font} font-size="13" font-weight="700" fill="#eaa074" letter-spacing="2"><textPath href="#a-baix" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">DE L'EMPORDÀ</textPath></text>
</svg>`,
  },
  {
    id: "b-perfil",
    nom: "B · El perfil",
    idea: "Logotip tipogràfic modern: el perfil real de la Trail (sortit del GPX) dibuixa la muntanya sota el nom. Net i esportiu, s'adapta bé a samarretes, dorsals i xarxes.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 150">
  <path d="${camiPerfil(10, 310, 18, 78)} L310 86 L10 86 Z" fill="${verdMig}" opacity=".25"/>
  <path d="${camiPerfil(10, 310, 18, 78)}" fill="none" stroke="${terra}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
  <text x="160" y="122" text-anchor="middle" ${font} font-size="38" font-weight="900" fill="${verd}" letter-spacing="1">BALCÓ</text>
  <text x="160" y="143" text-anchor="middle" ${font} font-size="13" font-weight="700" fill="${verdMig}" letter-spacing="5.5">TRAIL · DE L'EMPORDÀ</text>
</svg>`,
  },
  {
    id: "c-dolmen",
    nom: "C · El dolmen",
    idea: "La Trail passa per dolmens i paradolmens de Verdera. Un dolmen fa de marc: a dins, el sol sobre la plana i el mar de l'Empordà. Símbol senzill, fàcil de recordar i molt propi d'aquesta muntanya.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect x="8" y="8" width="184" height="184" rx="36" fill="${crema}" stroke="${verd}" stroke-width="6"/>
  <circle cx="100" cy="98" r="22" fill="${terra}"/>
  <rect x="58" y="104" width="84" height="22" fill="${mar}" opacity=".45"/>
  <path d="M58 116 Q80 108 100 116 T142 114 L142 126 L58 126 Z" fill="${verdMig}" opacity=".8"/>
  <path d="M34 66 L166 58 L170 74 L30 80 Z" fill="${verd}"/>
  <path d="M42 80 L60 80 L62 130 L40 130 Z" fill="${verd}"/>
  <path d="M140 78 L160 76 L162 130 L138 130 Z" fill="${verd}"/>
  <rect x="26" y="130" width="148" height="6" rx="3" fill="${verd}"/>
  <text x="100" y="162" text-anchor="middle" ${font} font-size="14" font-weight="900" fill="${verd}" letter-spacing="0.5">BALCÓ DE L'EMPORDÀ</text>
  <text x="100" y="180" text-anchor="middle" ${font} font-size="11" font-weight="700" fill="${terra}" letter-spacing="6">TRAIL</text>
</svg>`,
  },
  {
    id: "d-tramuntana",
    nom: "D · Tramuntana",
    idea: "Escut esportiu amb les muntanyes de Verdera, Sant Pere de Rodes i les ratlles de la tramuntana. Més dinàmic i de competició, pensat per destacar en cartells i medalles.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220">
  <path d="M100 6 L186 30 L186 112 C186 164 146 196 100 214 C54 196 14 164 14 112 L14 30 Z" fill="${verd}"/>
  <path d="M100 18 L174 38 L174 112 C174 156 140 184 100 200 C60 184 26 156 26 112 L26 38 Z" fill="none" stroke="#eaa074" stroke-width="2"/>
  <g stroke="${crema}" stroke-width="4" stroke-linecap="round" opacity=".85">
    <path d="M44 56 H96"/><path d="M58 68 H120"/><path d="M40 80 H84"/>
  </g>
  <path d="M30 140 L70 92 L88 106 L112 70 L122 78 L128 68 L170 122 L170 140 Z" fill="${verdMig}"/>
  <path d="M118 78 v-9 h3 v-5 h3 v5 h3 v9 Z" fill="${crema}"/>
  <path d="M30 140 L60 118 L92 128 L132 100 L170 132 L170 140 Z" fill="${terra}"/>
  <text x="100" y="166" text-anchor="middle" ${font} font-size="26" font-weight="900" fill="${crema}" letter-spacing="1">BALCÓ</text>
  <text x="100" y="184" text-anchor="middle" ${font} font-size="9" font-weight="700" fill="#eaa074" letter-spacing="1.5">DE L'EMPORDÀ · TRAIL</text>
</svg>`,
  },
];

for (const l of logos) await writeFile(path.join(dir, `logo-${l.id}.svg`), l.svg + "\n", "utf8");

const targeta = (l) => `
<section class="proposta">
  <h2>${l.nom}</h2>
  <p>${l.idea}</p>
  <div class="mostres">
    <div class="clar">${l.svg}</div>
    <div class="fosc">${l.svg}</div>
    <div class="petit"><div>${l.svg}</div><div>${l.svg}</div><span>Mides petites (capçalera i icona)</span></div>
  </div>
  <div class="capcalera"><img src="../public/img/logo-aebe.png" alt=""><span class="sep"></span><div class="logo-cursa">${l.svg}</div><span class="titol">Trail Balcó de l'Empordà</span></div>
</section>`;

await writeFile(
  path.join(dir, "logos.html"),
  `<!DOCTYPE html>
<html lang="ca"><head><meta charset="utf-8"><title>Propostes de logo · Trail Balcó de l'Empordà</title>
<style>
  body { font-family: "Segoe UI", system-ui, sans-serif; background: #faf8f5; color: #0f1f19; margin: 0; padding: 32px; }
  h1 { margin: 0 0 4px; } .intro { color: #34664f; margin: 0 0 32px; max-width: 70ch; }
  .proposta { background: #fff; border-radius: 16px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px #0001; }
  .proposta h2 { margin: 0; } .proposta p { color: #2a5241; max-width: 70ch; }
  .mostres { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
  .mostres > div { border-radius: 12px; padding: 20px; display: flex; align-items: center; justify-content: center; min-height: 200px; }
  .mostres svg { max-height: 180px; max-width: 100%; }
  .clar { background: #faf8f5; border: 1px solid #dfece4; } .fosc { background: #0f1f19; }
  .petit { background: #f2f7f4; flex-wrap: wrap; gap: 16px; }
  .petit > div:nth-child(1) svg { height: 64px; } .petit > div:nth-child(2) svg { height: 32px; }
  .petit span { width: 100%; text-align: center; font-size: 12px; color: #468064; }
  .capcalera { margin-top: 16px; display: flex; align-items: center; gap: 12px; padding: 12px 16px; border: 1px solid #dfece4; border-radius: 12px; }
  .capcalera img { height: 44px; } .capcalera .sep { width: 1px; height: 36px; background: #c0d9ca; }
  .capcalera .logo-cursa svg { height: 44px; width: auto; display: block; } .capcalera .titol { font-weight: 700; color: #1d372d; }
</style></head>
<body>
<h1>Propostes de logo per a la cursa</h1>
<p class="intro">Quatre idees a partir de la serra de Verdera, el balcó sobre la plana i el mar, els dolmens i la tramuntana, amb els colors de la web. Cada proposta es veu sobre fons clar i fosc, a mida petita, i a la capçalera, al costat del logo de l'associació. Són esbossos: quan se'n triï una, es pot afinar (colors, tipografia en traços) o passar a un dissenyador.</p>
${logos.map(targeta).join("")}
</body></html>
`,
  "utf8"
);
console.log("Fet: propostes/logos.html");
