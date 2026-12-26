// Plantilles HTML de la web. Cada funció rep les dades ja carregades i retorna una pàgina sencera.
// Les classes de Tailwind que s'hi fan servir les recull input.css (@source), per això han d'aparèixer senceres al text.

// Comptador de visites (balcoemporda.goatcounter.com), compartit per les tres webs: per això el camí inclou el domini.
// No fa servir galetes i no compta les visites a localhost.
const comptador = `<script>window.goatcounter = { path: () => location.host + location.pathname.replace(/index\\.html$/, "") };</script>
<script data-goatcounter="https://balcoemporda.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const num = (n) => n.toLocaleString("ca");
const majuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const minuscula = (s) => s.charAt(0).toLowerCase() + s.slice(1); // només la primera lletra, per respectar els noms propis
const euros = (n) => `${num(n)} €`;
const data = (iso, opcions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("ca", { ...opcions, timeZone: "Europe/Madrid" }).format(new Date(`${iso}T12:00:00`));
const diaCurt = (iso) => majuscula(data(iso, { weekday: "long", day: "numeric", month: "long" }));
const desnivell = (d) => (d < 0 ? `${num(Math.abs(d))} m−` : `${num(d)} m+`);
// "a l'1 de febrer", "al 18 de gener": l'article apostrofat només va davant de l'1 i l'11
const ambArticle = (iso) => {
  const dia = new Date(`${iso}T12:00:00`).getDate();
  return `${dia === 1 || dia === 11 ? "a l'" : "al "}${data(iso, { day: "numeric", month: "long" })}`;
};
const nombres =["zero", "una", "dues", "tres", "quatre", "cinc", "sis", "set", "vuit"];

export const urlCursa = (c) => `${c.slug}.html`;

// Dies de l'edició en una línia: "20 i 21 de febrer del 2027"
const diesEdicio = (dies) => {
  const [primer, darrer] = [dies[0], dies[dies.length - 1]];
  const d1 = new Date(`${primer}T12:00:00`).getDate();
  return dies.length > 1 ? `${d1} i ${data(darrer, { day: "numeric", month: "long", year: "numeric" })}` : data(primer);
};

const classeBoto = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold shadow-sm transition";
const boto = (href, text, extra = "") =>
  `<a href="${esc(href)}" class="${classeBoto} bg-terra-500 text-white hover:bg-terra-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terra-500 ${extra}">${text}</a>`;

// Mentre no hi ha enllaç d'inscripcions, el botó diu que s'obriran aviat
const botoInscripcions = (edicio, text, extra = "") =>
  edicio.inscripcions
    ? boto(edicio.inscripcions, text, extra)
    : `<span class="${classeBoto} cursor-default bg-white/90 text-terra-700 ring-1 ring-terra-300 ${extra}" title="Les inscripcions encara no són obertes">Inscripcions aviat</span>`;

const muntanyes = `
<svg class="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full sm:h-56" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 160 L180 90 L300 130 L470 40 L620 120 L760 70 L900 140 L1080 60 L1250 120 L1440 80 V220 H0 Z" fill="#2a5241" opacity=".55"/>
  <path d="M0 190 L220 130 L380 170 L560 110 L720 160 L880 120 L1040 175 L1220 130 L1440 170 V220 H0 Z" fill="#234236"/>
  <path d="M0 220 V205 Q360 180 720 200 T1440 195 V220 Z" fill="#faf8f5"/>
</svg>`;

// Marc comú: capçalera, menú, peu i avís d'edició passada
function pagina({ edicio, curses, titol, descripcio, actiu, cos, jsonLd }) {
  const titolComplet = titol ? `${titol} · ${edicio.nom} ${edicio.any}` : `${edicio.nom} ${edicio.any} · ${edicio.lema}`;
  const enllac = (href, text, clau) =>
    `<a href="${href}" class="rounded-md px-3 py-2 text-sm font-medium transition ${actiu === clau ? "bg-verdera-100 text-verdera-900" : "text-verdera-800 hover:bg-verdera-50"}"${actiu === clau ? ' aria-current="page"' : ""}>${text}</a>`;
  const menuCurses = curses
    .map((c) => `<a href="${urlCursa(c)}" class="block rounded-md px-3 py-2 text-sm text-verdera-800 hover:bg-verdera-50">${esc(c.nom)}${c.distanciaKm ? ` <span class="text-verdera-500">· ${num(c.distanciaKm)} km</span>` : ""}</a>`)
    .join("");
  const darrerDia = edicio.dies[edicio.dies.length - 1];

  return `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titolComplet)}</title>
<meta name="description" content="${esc(descripcio)}">
<meta property="og:title" content="${esc(titolComplet)}">
<meta property="og:description" content="${esc(descripcio)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ca_ES">
<meta property="og:image" content="https://trail.balcoemporda.cat/${esc(edicio.cartell?.compartir ?? "img/compartir.png")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d372d">
<link rel="icon" href="img/logo-cursa.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/site.css">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
${comptador}
</head>
<body class="flex min-h-screen flex-col bg-pedra text-verdera-950 antialiased">
<a href="#contingut" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">Salta al contingut</a>

<div id="avis-edicio" hidden class="bg-terra-600 px-4 py-2 text-center text-sm text-white">
  L'edició ${edicio.any} ja s'ha fet. Gràcies a tothom! Mentre preparem la propera, podeu consultar-ne les <a href="classificacions.html" class="font-semibold underline">classificacions</a>.
</div>
<script>if (new Date() > new Date("${darrerDia}T23:59:59")) document.getElementById("avis-edicio").hidden = false;</script>

<header class="sticky top-0 z-40 border-b border-verdera-100 bg-white/90 backdrop-blur">
  <div class="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
    <a href="index.html" class="flex items-center gap-3">
      <img src="img/logo-cursa.svg" alt="" class="size-12">
      <span class="leading-tight">
        <span class="block font-display text-base font-bold text-verdera-900 sm:text-lg">${esc(edicio.nom)}</span>
        <span class="hidden text-xs text-verdera-600 sm:block">${esc(edicio.lema)}</span>
      </span>
    </a>
    <nav class="ml-auto hidden items-center gap-1 lg:flex" aria-label="Principal">
      <div class="group relative">
        <a href="index.html#curses" class="rounded-md px-3 py-2 text-sm font-medium ${actiu?.startsWith("cursa") ? "bg-verdera-100 text-verdera-900" : "text-verdera-800 hover:bg-verdera-50"}">Curses ▾</a>
        <div class="invisible absolute left-0 top-full w-56 rounded-lg border border-verdera-100 bg-white p-2 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">${menuCurses}</div>
      </div>
      ${enllac("index.html#programa", "Programa", "programa")}
      ${enllac("premis.html", "Premis", "premis")}
      ${enllac("reglament.html", "Reglament", "reglament")}
      ${enllac("classificacions.html", "Classificacions", "classificacions")}
      ${enllac("organitzacio.html", "Organització", "organitzacio")}
    </nav>
    <span class="ml-auto hidden sm:block lg:ml-2">${botoInscripcions(edicio, "Inscripcions")}</span>
    <details class="relative ml-auto sm:ml-0 lg:hidden">
      <summary class="cursor-pointer list-none rounded-md border border-verdera-200 px-3 py-2 text-sm font-medium text-verdera-800">Menú</summary>
      <div class="absolute right-0 mt-2 w-64 rounded-lg border border-verdera-100 bg-white p-2 shadow-lg">
        <p class="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-verdera-500">Curses</p>
        ${menuCurses}
        <hr class="my-2 border-verdera-100">
        <a href="index.html#programa" class="block rounded-md px-3 py-2 text-sm text-verdera-800 hover:bg-verdera-50">Programa</a>
        <a href="premis.html" class="block rounded-md px-3 py-2 text-sm text-verdera-800 hover:bg-verdera-50">Premis</a>
        <a href="reglament.html" class="block rounded-md px-3 py-2 text-sm text-verdera-800 hover:bg-verdera-50">Reglament</a>
        <a href="classificacions.html" class="block rounded-md px-3 py-2 text-sm text-verdera-800 hover:bg-verdera-50">Classificacions</a>
        <a href="organitzacio.html" class="block rounded-md px-3 py-2 text-sm text-verdera-800 hover:bg-verdera-50">Organització</a>
        <div class="mt-2">${botoInscripcions(edicio, "Inscripcions", "w-full")}</div>
      </div>
    </details>
  </div>
</header>

<main id="contingut" class="flex-1">
${cos}
</main>

<footer class="mt-20 bg-verdera-950 text-verdera-100">
  <div class="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
    <div class="flex items-center gap-4">
      <img src="img/logo-cursa.svg" alt="" class="size-16">
      <div>
        <p class="font-display text-lg font-bold text-white">${esc(edicio.nom)}</p>
        <p class="mt-1 text-sm text-verdera-300">${esc(edicio.lloc)} · ${esc(diesEdicio(edicio.dies))}</p>
      </div>
    </div>
    <div>
      <p class="text-sm font-semibold text-white">Organitza</p>
      ${(() => {
        const entitat = `<img src="img/logo-aebe.png" alt="" class="size-12 shrink-0">
        <span class="text-sm">${esc(edicio.organitza.nom)}${edicio.organitza.web ? `<span class="mt-0.5 block text-xs text-verdera-300 group-hover:text-white">Web de l'associació →</span>` : ""}</span>`;
        return edicio.organitza.web
          ? `<a href="${esc(edicio.organitza.web)}" class="group mt-2 flex items-center gap-3 hover:text-white">${entitat}</a>`
          : `<div class="mt-2 flex items-center gap-3">${entitat}</div>`;
      })()}
      <a href="mailto:${esc(edicio.organitza.correu)}" class="mt-1 block text-sm text-terra-300 hover:underline">${esc(edicio.organitza.correu)}</a>
      <a href="organitzacio.html" class="mt-3 block text-sm text-verdera-300 hover:text-white hover:underline">Organitzadors i col·laboradors →</a>
    </div>
    <div>
      <p class="text-sm font-semibold text-white">Segueix-nos</p>
      <div class="mt-2 flex gap-3 text-sm">
        <a href="${esc(edicio.organitza.instagram)}" class="rounded-full border border-verdera-700 px-3 py-1 hover:bg-verdera-900">Instagram</a>
        <a href="${esc(edicio.organitza.facebook)}" class="rounded-full border border-verdera-700 px-3 py-1 hover:bg-verdera-900">Facebook</a>
      </div>
    </div>
  </div>
  <p class="mx-auto max-w-6xl px-4 pb-8 text-xs text-verdera-400">Comptem les visites de manera anònima, sense galetes.</p>
</footer>
</body>
</html>
`;
}

const xifra = (valor, etiqueta) => `
  <div>
    <dt class="text-xs uppercase tracking-wide text-verdera-300">${etiqueta}</dt>
    <dd class="font-display text-2xl font-bold text-white sm:text-3xl">${valor}</dd>
  </div>`;

// Text del Parc Natural del Cap de Creus: és condició del permís, ha de sortir tal com el van facilitar i ben visible
const avisParc = (p) => `
  <aside class="flex gap-4 rounded-2xl border-l-4 border-verdera-600 bg-verdera-100 p-6 shadow-sm" aria-labelledby="parc-natural">
    <svg class="mt-1 size-8 shrink-0 text-verdera-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22V12"/><path d="M12 12c0-4 3-7 7-8-1 4-3 7-7 8Z"/><path d="M12 15c0-3-2.5-5.5-6-6 .5 3 2.5 5.5 6 6Z"/></svg>
    <div>
      <h2 id="parc-natural" class="font-display text-xl font-bold text-verdera-900">${esc(p.titol)}</h2>
      <p class="mt-2 text-verdera-800">${esc(p.text)}</p>
      <p class="mt-3 text-xs text-verdera-600">${esc(p.font)}</p>
    </div>
  </aside>`;

const etiquetaNova =`<span class="rounded-full bg-terra-500 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">Nova</span>`;
const puntColor = (m) => (m?.color ? `<span class="inline-block size-3 shrink-0 rounded-full ring-1 ring-black/10" style="background:${esc(m.color)}"></span>` : "");

function targetaCursa(c) {
  return `
  <a href="${urlCursa(c)}" class="group flex flex-col rounded-2xl border border-verdera-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-terra-300 hover:shadow-md">
    <div class="flex items-center justify-between gap-2">
      <h3 class="flex items-center gap-2 font-display text-xl font-bold text-verdera-900">${puntColor(c.marcatge)}${esc(c.nom)}</h3>
      ${c.nova ? etiquetaNova : ""}
    </div>
    ${c.distanciaKm ? `<p class="mt-3 font-display text-3xl font-bold text-terra-600">${num(c.distanciaKm)} km <span class="text-xl text-verdera-500">${desnivell(c.desnivell)}</span></p>` : `<p class="mt-3 font-display text-3xl font-bold text-terra-600">Infantil</p>`}
    <p class="mt-3 flex-1 text-sm text-verdera-700">${esc(c.resum)}</p>
    <p class="mt-4 text-sm font-medium text-verdera-600">${esc(diaCurt(c.dia))} · ${esc(c.sortida)} h</p>
    <span class="mt-4 text-sm font-semibold text-terra-600 group-hover:underline">Detalls →</span>
  </a>`;
}

// Resum de preus: una fila per cursa (o per edat, si canvia), amb el preu online i el presencial.
// Surt dels "preus" de curses.json: el concepte diu si és online, presencial o tots dos, i per a qui.
function panellPreus({ edicio, curses }) {
  const fila = (nom, detall, online, presencial, mes = "") => `<tr>
          <th scope="row" class="py-3 pr-2 text-left font-semibold text-verdera-900">${nom}${detall ? `<span class="block text-sm font-normal text-verdera-600">${esc(detall)}</span>` : ""}</th>
          ${[online, presencial].map((p) => `<td class="py-3 pl-2 text-right font-display text-lg font-bold whitespace-nowrap text-verdera-900">${p === undefined ? "–" : mes + euros(p)}</td>`).join("")}
        </tr>`;
  const files = curses.filter((c) => c.preus?.length).flatMap((c) => {
    const grups = new Map();
    for (const { concepte, preu } of c.preus) {
      const qui = /^(online|presencial)/i.test(concepte) ? "" : concepte.split(/[,(]/)[0].trim();
      const grup = grups.get(qui) ?? grups.set(qui, {}).get(qui);
      const online = /online/i.test(concepte), presencial = /presencial/i.test(concepte);
      if (online || !presencial) grup.online = preu;
      if (presencial || !online) grup.presencial = preu;
    }
    return [...grups].map(([qui, g]) => fila(`<a href="${urlCursa(c)}" class="hover:underline">${esc(c.nom)}</a>`, qui, g.online, g.presencial));
  });
  const aPart = curses.filter((c) => !c.preus?.length && c.web);
  return `<div id="preus" class="scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm sm:col-span-2 lg:col-span-3">
      <h3 class="font-semibold text-verdera-900">Preus</h3>
      <table class="mt-2 w-full">
        <thead><tr class="align-bottom text-sm text-verdera-600">
          <th scope="col" class="py-2 text-left font-medium">Cursa</th>
          <th scope="col" class="py-2 pl-2 text-right font-medium">Online<span class="block text-xs font-normal">fins ${esc(ambArticle(edicio.tancamentInscripcions))}</span></th>
          <th scope="col" class="py-2 pl-2 text-right font-medium">Presencial</th>
        </tr></thead>
        <tbody class="divide-y divide-verdera-100 border-t border-verdera-100">
        ${files.join("")}
        ${edicio.samarreta ? fila("Samarreta", "Opcional", edicio.samarreta.online, edicio.samarreta.presencial, "+") : ""}
        </tbody>
      </table>
      ${aPart.map((c) => `<p class="mt-3 text-sm text-verdera-700">${esc(c.nom)}: tota la informació, a la <a href="${esc(c.web)}" class="font-semibold text-terra-600 hover:underline">web de les curses infantils</a>.</p>`).join("")}
    </div>`;
}

export function inici({ edicio, curses }) {
  const programa = edicio.dies
    .map((dia) => {
      const actes = edicio.programa.filter((a) => a.dia === dia);
      return `
      <div class="rounded-2xl bg-white p-6 shadow-sm">
        <h3 class="font-display text-lg font-bold text-verdera-900">${esc(diaCurt(dia))}</h3>
        <ol class="mt-4 space-y-3">
          ${actes
            .map(
              (a) => `<li class="flex gap-4">
            <span class="w-24 shrink-0 font-display font-bold ${a.destacat ? "text-terra-600" : "text-verdera-600"}">${esc(a.hora)}${a.fins ? `–${esc(a.fins)}` : ""}</span>
            <span>
              <span class="${a.destacat ? "font-semibold text-verdera-950" : "text-verdera-800"}">${esc(a.text)}</span>
              ${a.lloc ? `<span class="block text-sm text-verdera-500">${esc(a.lloc)}</span>` : ""}
            </span>
          </li>`
            )
            .join("")}
        </ol>
      </div>`;
    })
    .join("");

  const infoPractica = edicio.infoPractica
    .map(
      (i) => `<div class="rounded-2xl bg-white p-6 shadow-sm">
      <h3 class="font-semibold text-verdera-900">${esc(i.titol)}</h3>
      <p class="mt-2 text-sm text-verdera-700">${esc(i.text)}</p>
      ${i.titol === "Marcatge" ? `<ul class="mt-3 space-y-1 text-sm">${curses.filter((c) => c.marcatge).map((c) => `<li class="flex items-center gap-2">${puntColor(c.marcatge)}<span class="font-medium text-verdera-900">${esc(c.nom)}:</span> <span class="text-verdera-700">${esc(minuscula(c.marcatge.nom))}</span></li>`).join("")}</ul>` : ""}
      ${(i.enllacos ?? []).map((e) => `<a href="${esc(e.url)}" class="mt-2 mr-3 inline-block text-sm font-semibold text-terra-600 hover:underline">${esc(e.text)} →</a>`).join("")}
    </div>`
    )
    .join("");

  const ordenades = [...curses].sort((a, b) => (b.distanciaKm ?? 0) - (a.distanciaKm ?? 0));

  const cos = `
<section class="relative overflow-hidden bg-gradient-to-b from-verdera-950 via-verdera-900 to-verdera-700 pb-40 pt-16 text-white sm:pb-56 sm:pt-24">
  ${edicio.cartell ? "" : `<div class="absolute right-[12%] top-16 size-20 rounded-full bg-terra-300/60 sm:size-28" aria-hidden="true"></div>`}
  <div class="relative z-10 mx-auto max-w-6xl px-4${edicio.cartell ? " md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-10" : ""}">
    <div>
    <p class="text-sm font-semibold uppercase tracking-[0.2em] text-terra-300">${esc(edicio.lloc)} · ${esc(diesEdicio(edicio.dies))}</p>
    <h1 class="mt-4 max-w-3xl font-display text-5xl font-extrabold leading-tight sm:text-7xl">${esc(edicio.nom)}</h1>
    <p class="mt-4 text-xl text-verdera-100 sm:text-2xl">${esc(edicio.lema)}</p>
    <div class="mt-8 flex flex-wrap gap-3">
      ${botoInscripcions(edicio, "Inscriu-t'hi")}
      <a href="#curses" class="inline-flex items-center rounded-full border border-white/40 px-5 py-2.5 font-semibold text-white transition hover:bg-white/10">Veure les curses</a>
    </div>
    </div>
    ${
      edicio.cartell
        ? `<a href="${esc(edicio.cartell.imatge)}" target="_blank" rel="noopener" class="mx-auto mt-10 block w-52 rounded-xl shadow-2xl ring-1 ring-white/20 transition hover:scale-[1.02] md:mx-0 md:mt-0 md:w-64 lg:w-72">
      <img src="${esc(edicio.cartell.petit)}" alt="Cartell del ${esc(edicio.nom)} ${edicio.any}. Obre'l en gran" width="640" height="960" class="h-auto w-full rounded-xl">
    </a>`
        : ""
    }
  </div>
  ${muntanyes}
</section>

<section class="mx-auto -mt-16 max-w-6xl px-4 sm:-mt-24" aria-labelledby="novetats">
  <div class="relative rounded-2xl border border-terra-200 bg-white p-6 shadow-lg sm:p-8">
    <h2 id="novetats" class="font-display text-2xl font-bold text-verdera-900">Novetats ${edicio.any}</h2>
    <div class="mt-4 grid gap-6 sm:grid-cols-2">
      ${edicio.novetats.map((n) => `<div><h3 class="font-semibold text-terra-600">${esc(n.titol)}</h3><p class="mt-1 text-verdera-700">${esc(n.text)}</p></div>`).join("")}
    </div>
  </div>
</section>

${edicio.parcNatural ? `<section class="mx-auto mt-10 max-w-6xl px-4">${avisParc(edicio.parcNatural)}</section>` : ""}

<section id="curses" class="mx-auto mt-20 max-w-6xl scroll-mt-24 px-4">
  <h2 class="font-display text-3xl font-bold text-verdera-900">Les curses</h2>
  <p class="mt-2 text-verdera-700">${majuscula(nombres[curses.length] ?? String(curses.length))} maneres de viure la serra de Verdera, des dels més petits fins als més intrèpids.</p>
  <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${ordenades.map(targetaCursa).join("")}</div>
</section>

<section id="programa" class="mx-auto mt-20 max-w-6xl scroll-mt-24 px-4">
  <h2 class="font-display text-3xl font-bold text-verdera-900">Programa</h2>
  <div class="mt-8 grid gap-6 md:grid-cols-2">${programa}</div>
  ${edicio.avisPluja ? `<p class="mt-4 text-sm text-verdera-600">${esc(edicio.avisPluja)}</p>` : ""}
</section>

<section class="mx-auto mt-20 max-w-6xl px-4">
  <h2 class="font-display text-3xl font-bold text-verdera-900">Informació pràctica</h2>
  <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${panellPreus({ edicio, curses: ordenades })}${infoPractica}</div>
</section>
${
  // Si la cursa forma part d'un circuit aquella edició (p. ex. Empordà Trail Series), "circuit": {nom, url, text} a edicio.json
  edicio.circuit
    ? `
<section class="mx-auto mt-20 max-w-6xl px-4">
  <div class="flex flex-col gap-6 rounded-2xl bg-verdera-100 p-8 sm:flex-row sm:items-center">
    <div class="flex-1">
      <h2 class="font-display text-2xl font-bold text-verdera-900">${esc(edicio.circuit.nom)}</h2>
      <p class="mt-2 text-verdera-800">${esc(edicio.circuit.text)}</p>
    </div>
    <a href="${esc(edicio.circuit.url)}" class="shrink-0 rounded-full border border-verdera-700 px-5 py-2.5 font-semibold text-verdera-900 hover:bg-white">Web del circuit →</a>
  </div>
</section>`
    : ""
}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${edicio.nom} ${edicio.any}`,
    description: edicio.lema,
    startDate: edicio.dies[0],
    endDate: edicio.dies[edicio.dies.length - 1],
    location: { "@type": "Place", name: `${edicio.puntDeSortida}, ${edicio.lloc}`, address: { "@type": "PostalAddress", addressLocality: edicio.lloc, addressCountry: "ES" } },
    organizer: { "@type": "Organization", name: edicio.organitza.nom, email: edicio.organitza.correu, ...(edicio.organitza.web ? { url: edicio.organitza.web } : {}) },
    ...(edicio.inscripcions ? { offers: { "@type": "Offer", url: edicio.inscripcions } } : {}),
  };

  return pagina({
    edicio,
    curses,
    actiu: "inici",
    descripcio: `${edicio.nom} ${edicio.any}: curses de muntanya per la serra de Verdera, a ${edicio.lloc}, el ${diesEdicio(edicio.dies)}. ${curses.map((c) => c.nom).join(", ")}.`,
    cos,
    jsonLd,
  });
}

// Perfil d'altitud dibuixat a partir del track, amb els avituallaments marcats al seu quilòmetre
function perfilSvg(c, perfil) {
  const W = 800, H = 220, esq = 44, dre = 12, dalt = 16, baix = 28;
  const { punts, totalKm, minEle, maxEle } = perfil;
  const baseEle = Math.floor(minEle / 100) * 100, topEle = Math.ceil(maxEle / 100) * 100;
  const x = (km) => esq + (km / totalKm) * (W - esq - dre);
  const y = (e) => dalt + (1 - (e - baseEle) / (topEle - baseEle)) * (H - dalt - baix);
  const linia = punts.map(([km, e], i) => `${i ? "L" : "M"}${x(km).toFixed(1)} ${y(e).toFixed(1)}`).join(" ");
  const area = `${linia} L${x(totalKm).toFixed(1)} ${y(baseEle)} L${x(0)} ${y(baseEle)} Z`;
  const pasKm = totalKm > 12 ? 5 : totalKm > 5 ? 2 : 1;
  const marquesKm = [];
  for (let k = 0; k <= totalKm; k += pasKm) marquesKm.push(k);
  const marquesEle = [];
  for (let e = baseEle; e <= topEle; e += topEle - baseEle > 400 ? 200 : 100) marquesEle.push(e);
  // Altitud del track al km de cada avituallament (els km oficials s'escalen a la longitud del track)
  const eleA = (km) => punts.reduce((m, p) => (Math.abs(p[0] - km) < Math.abs(m[0] - km) ? p : m))[1];
  const avits = c.avituallaments.map((a) => {
    const km = (a.km / c.distanciaKm) * totalKm;
    return `<g><circle cx="${x(km).toFixed(1)}" cy="${y(eleA(km)).toFixed(1)}" r="5" fill="#c85a27" stroke="#fff" stroke-width="2"/><title>Km ${num(a.km)}: ${esc(a.lloc)}</title></g>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="h-auto w-full" role="img" aria-label="Perfil d'altitud de la ${esc(c.nom)}: de ${num(Math.round(minEle))} a ${num(Math.round(maxEle))} metres">
    ${marquesEle.map((e) => `<line x1="${esq}" x2="${W - dre}" y1="${y(e)}" y2="${y(e)}" stroke="#dfece4"/><text x="${esq - 6}" y="${y(e) + 4}" text-anchor="end" font-size="11" fill="#468064">${e}</text>`).join("")}
    <path d="${area}" fill="#c0d9ca" opacity=".7"/>
    <path d="${linia}" fill="none" stroke="#2a5241" stroke-width="2" stroke-linejoin="round"/>
    ${marquesKm.map((k) => `<text x="${x(k)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#468064">${k} km</text>`).join("")}
    ${avits.join("")}
  </svg>`;
}

const bloc = (titol, contingut, extra = "") => `
  <section class="rounded-2xl bg-white p-6 shadow-sm ${extra}">
    <h2 class="font-display text-xl font-bold text-verdera-900">${titol}</h2>
    <div class="mt-4">${contingut}</div>
  </section>`;

export function cursa({ edicio, curses, productes, perfil, c }) {
  const capcalera = `
<section class="relative overflow-hidden bg-gradient-to-b from-verdera-950 to-verdera-800 pb-32 pt-12 text-white sm:pb-44">
  <div class="relative mx-auto max-w-6xl px-4">
    <a href="index.html#curses" class="text-sm text-verdera-300 hover:text-white">← Totes les curses</a>
    ${c.edicio ? `<p class="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-terra-300">${esc(c.edicio)} edició</p>` : ""}
    <div class="${c.edicio ? "mt-1" : "mt-4"} flex items-center gap-3">
      <h1 class="font-display text-4xl font-extrabold sm:text-6xl">${esc(c.nom)}</h1>
      ${c.nova ? etiquetaNova : ""}
    </div>
    <dl class="mt-8 grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
      ${c.distanciaKm ? xifra(`${num(c.distanciaKm)} km`, "Distància") + xifra(desnivell(c.desnivell), c.desnivell < 0 ? "Desnivell negatiu" : "Desnivell positiu") : ""}
      ${xifra(esc(majuscula(data(c.dia, { weekday: "long", day: "numeric" }))), "Dia")}
      ${xifra(`${esc(c.sortida)} h`, "Sortida")}
    </dl>
  </div>
  ${muntanyes}
</section>`;

  if (c.externa) {
    const cos = `${capcalera}
<div class="relative mx-auto -mt-16 max-w-3xl px-4">
  ${bloc("La cursa dels més petits", c.descripcio.map((p) => `<p class="mt-3 text-verdera-800 first:mt-0">${esc(p)}</p>`).join("") + `<p class="mt-4 font-medium text-verdera-700">${esc(majuscula(data(c.dia)))}, a les ${esc(c.sortida)} h</p>` + (c.web ? `<a href="${esc(c.web)}" class="mt-6 inline-flex items-center gap-2 rounded-full bg-terra-500 px-6 py-3 font-semibold text-white shadow-sm hover:bg-terra-600">Tota la informació a la web de la ${esc(c.nom)} →</a>` : ""))}
</div>`;
    return pagina({ edicio, curses, actiu: `cursa-${c.slug}`, titol: c.nom, descripcio: c.resum, cos });
  }

  const preus = `
    <table class="w-full text-left">
      <tbody class="divide-y divide-verdera-100">
        ${c.preus.map((p) => `<tr><td class="py-2 pr-2 text-verdera-800">${esc(p.concepte)}</td><td class="py-2 text-right font-display text-lg font-bold whitespace-nowrap text-verdera-900">${euros(p.preu)}</td></tr>`).join("")}
      </tbody>
    </table>
    ${
      c.samarreta
        ? `<div class="mt-4 rounded-lg bg-terra-50 p-3 text-sm text-terra-800">
        <p class="font-semibold">${esc(edicio.samarreta.text)}</p>
        <p class="mt-1">Online ${euros(edicio.samarreta.online)} · presencial ${euros(edicio.samarreta.presencial)}. Talla assegurada per a les inscripcions fetes fins ${esc(ambArticle(edicio.samarreta.tallaAssegurada))}.</p>
      </div>`
        : ""
    }
    <div class="mt-5">${botoInscripcions(edicio, "Inscriu-t'hi", "w-full")}</div>`;

  const informacio = `
    <dl class="space-y-4 text-sm">
      <div><dt class="font-semibold text-verdera-900">Dia i hora</dt><dd class="mt-0.5 text-verdera-700">${esc(majuscula(data(c.dia)))}, ${esc(c.sortida)} h</dd></div>
      <div><dt class="font-semibold text-verdera-900">Sortida</dt><dd class="mt-0.5 text-verdera-700">${esc(edicio.puntDeSortida)}, ${esc(edicio.lloc)}</dd></div>
      <div><dt class="font-semibold text-verdera-900">Recollida de dorsals</dt><dd class="mt-0.5 text-verdera-700">${esc(c.recollida)}</dd></div>
      ${c.marcatge ? `<div><dt class="font-semibold text-verdera-900">Marcatge</dt><dd class="mt-0.5 flex items-center gap-2 text-verdera-700">${puntColor(c.marcatge)}${esc(c.marcatge.nom)}</dd></div>` : ""}
      ${c.places ? `<div><dt class="font-semibold text-verdera-900">Places</dt><dd class="mt-0.5 text-verdera-700">${c.places}</dd></div>` : ""}
      <div><dt class="font-semibold text-verdera-900">Edat</dt><dd class="mt-0.5 text-verdera-700">${esc(c.edat)}</dd></div>
      ${(c.notes ?? []).map((n) => `<div><dd class="text-verdera-700">${esc(n)}</dd></div>`).join("")}
    </dl>`;

  const tempsTall = `<ul class="space-y-2">${c.tempsTall.map((t) => `<li class="flex justify-between gap-4 text-sm"><span class="text-verdera-800">${esc(t.lloc)}</span><span class="font-semibold text-verdera-900">${esc(t.temps)}</span></li>`).join("")}</ul>`;

  const ruta = c.ruta
    ? `<ol class="relative ml-2 border-l-2 border-dashed border-verdera-200">
    ${c.ruta.map((p, i) => `<li class="relative pb-2 pl-5 text-sm ${i === 0 || i === c.ruta.length - 1 ? "font-semibold text-verdera-900" : "text-verdera-700"}"><span class="absolute -left-[7px] top-1.5 size-3 rounded-full ${i === 0 || i === c.ruta.length - 1 ? "bg-terra-500" : "border-2 border-verdera-300 bg-white"}"></span>${esc(p)}</li>`).join("")}
  </ol>`
    : "";

  const recorregut = perfil
    ? `${perfilSvg(c, perfil)}
    <div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
      <a href="tracks/${esc(c.track)}" download="${esc(`${c.slug}-balco-emporda-${edicio.any}.gpx`)}" class="font-semibold text-terra-600 hover:underline">Descarrega el track (GPX) ↓</a>
      <span class="flex items-center gap-2 text-verdera-600"><span class="inline-block size-3 rounded-full bg-terra-500"></span>Avituallaments</span>
    </div>
    ${ruta ? `<div class="mt-6">${ruta}</div>` : ""}`
    : ruta;

  const hiHaProvisionals = c.avituallaments.some((a) => a.provisional);
  const avituallaments = `
    <div class="grid gap-4 sm:grid-cols-2">
      ${c.avituallaments
        .map(
          (a) => `<div class="rounded-xl border border-verdera-100 p-4">
        <p class="font-display font-bold text-terra-600">Km ${num(a.km)}${a.provisional ? ` <span class="font-sans text-xs font-medium text-verdera-500">(provisional)</span>` : ""}</p>
        <p class="font-semibold text-verdera-900">${esc(a.lloc)}</p>
        <p class="mt-2 text-sm text-verdera-700">${productes[a.productes].map(esc).join(" · ")}</p>
      </div>`
        )
        .join("")}
    </div>
    <p class="mt-3 text-xs text-verdera-500">${esc(edicio.avisAvituallaments)}${hiHaProvisionals ? " Els quilòmetres marcats com a provisionals poden canviar." : ""}</p>`;

  const premis = c.competitiva === false ? "" : bloc("Premis", `<ul class="list-disc space-y-1 pl-5 text-sm text-verdera-800">${(c.premis ?? []).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`);

  const cos = `${capcalera}
<div class="relative mx-auto -mt-16 grid max-w-6xl gap-6 px-4 sm:-mt-24 lg:grid-cols-3">
  <div class="space-y-6 lg:col-span-2">
    ${bloc("La cursa", c.descripcio.map((p) => `<p class="mt-3 text-verdera-800 first:mt-0">${esc(p)}</p>`).join(""))}
    ${edicio.parcNatural ? avisParc(edicio.parcNatural) : ""}
    ${recorregut ? bloc("Recorregut", recorregut) : ""}
    ${bloc("Avituallaments", avituallaments)}
  </div>
  <aside class="space-y-6">
    ${bloc("Inscripció", preus)}
    ${bloc("Informació", informacio)}
    ${bloc(c.tempsTall.length > 1 ? "Temps de tall" : "Temps màxim", tempsTall)}
    ${premis}
  </aside>
</div>`;

  return pagina({
    edicio,
    curses,
    actiu: `cursa-${c.slug}`,
    titol: c.nom,
    descripcio: `${c.nom} del ${edicio.nom} ${edicio.any}: ${num(c.distanciaKm)} km i ${desnivell(c.desnivell)}. ${c.resum}`,
    cos,
  });
}

const capcaleraSimple = (titol, subtitol) => `
<section class="bg-gradient-to-b from-verdera-950 to-verdera-800 pb-24 pt-12 text-white">
  <div class="mx-auto max-w-4xl px-4">
    <h1 class="font-display text-4xl font-extrabold sm:text-5xl">${titol}</h1>
    ${subtitol ? `<p class="mt-3 text-verdera-200">${subtitol}</p>` : ""}
  </div>
</section>`;

export function premisPagina({ edicio, curses }) {
  const ambPremis = curses.filter((c) => c.premis?.length);
  const sensePremis = curses.filter((c) => c.competitiva === false).map((c) => c.nom);
  const cos = `${capcaleraSimple("Premis", "Els premis de classificació de cada modalitat.")}
<div class="relative mx-auto -mt-12 grid max-w-4xl gap-6 px-4 sm:grid-cols-2">
  ${ambPremis.map((c) => bloc(`<a href="${urlCursa(c)}" class="hover:underline">${esc(c.nom)}</a>`, `<ul class="list-disc space-y-1 pl-5 text-sm text-verdera-800">${c.premis.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`)).join("")}
</div>
<p class="mx-auto mt-6 max-w-4xl px-4 text-sm text-verdera-600">L'organització es reserva el dret a modificar les categories. Els premis no són acumulables.${sensePremis.length ? ` La ${sensePremis.join(" i la ")} no és competitiva i no té premis.` : ""}</p>`;
  return pagina({ edicio, curses, actiu: "premis", titol: "Premis", descripcio: `Categories i premis de cada cursa del ${edicio.nom} ${edicio.any}.`, cos });
}

export function reglamentPagina({ edicio, curses, reglament }) {
  // Una fitxa per cursa amb el que diu el reglament: places, edat, preus i temps de tall
  const fila = (etiqueta, valor) => `<div class="flex justify-between gap-4 py-1"><dt class="text-verdera-700">${etiqueta}</dt><dd class="text-right font-semibold text-verdera-900">${valor}</dd></div>`;
  const fitxes = curses
    .filter((c) => !c.externa)
    .map(
      (c) => `<div class="rounded-xl border border-verdera-100 p-5">
      <h3 class="flex items-center gap-2 font-display text-lg font-bold text-verdera-900">${puntColor(c.marcatge)}<a href="${urlCursa(c)}" class="hover:underline">${esc(c.nom)}</a> <span class="text-sm font-normal text-verdera-500">${num(c.distanciaKm)} km · ${desnivell(c.desnivell)}</span></h3>
      <p class="mt-2 text-sm text-verdera-700"><span class="font-semibold text-verdera-900">${c.places ? `${c.places} places.` : ""}</span> ${esc(c.edat)}</p>
      <h4 class="mt-4 text-xs font-semibold uppercase tracking-wide text-verdera-500">Preus</h4>
      <dl class="mt-1 divide-y divide-verdera-50 text-sm">${c.preus.map((p) => fila(esc(p.concepte), euros(p.preu))).join("")}</dl>
      <h4 class="mt-4 text-xs font-semibold uppercase tracking-wide text-verdera-500">Temps de tall</h4>
      <dl class="mt-1 divide-y divide-verdera-50 text-sm">${c.tempsTall.map((t) => fila(esc(t.lloc), esc(t.temps))).join("")}</dl>
    </div>`
    )
    .join("");
  const cos = `${capcaleraSimple("Reglament", `Actualitzat el ${esc(data(reglament.actualitzat, { day: "numeric", month: "long", year: "numeric" }))}`)}
<div class="relative mx-auto -mt-12 max-w-4xl space-y-6 px-4">
  ${bloc(
    "Cada cursa",
    `<div class="grid gap-4 sm:grid-cols-2">${fitxes}</div>
    <p class="mt-4 text-sm text-verdera-700"><span class="font-semibold text-verdera-900">${esc(edicio.samarreta.text)}</span> per a totes les curses: online ${euros(edicio.samarreta.online)} i presencial ${euros(edicio.samarreta.presencial)}. Talla assegurada per a les inscripcions fetes fins ${esc(ambArticle(edicio.samarreta.tallaAssegurada))}.</p>`
  )}
  ${bloc("Normes comunes", `<ol class="list-decimal space-y-2 pl-5 text-verdera-800">${reglament.comunes.map((r) => `<li>${esc(r)}</li>`).join("")}</ol>`)}
  ${bloc("Protecció de dades", `<p class="text-sm text-verdera-800">${esc(reglament.dades)}</p>`)}
  ${reglament.imatges ? bloc("Drets d'imatge", `<p class="text-sm text-verdera-800">${esc(reglament.imatges)}</p>`) : ""}
</div>`;
  return pagina({ edicio, curses, actiu: "reglament", titol: "Reglament", descripcio: `Reglament del ${edicio.nom} ${edicio.any}: places, edats, preus, temps de tall i normes.`, cos });
}

// ---- Classificacions (dades de data/classificacions/AAAA.json, importades de curses.cat) ----

const ordreCurses = ["trail", "expres", "mini", "marxa", "vertical", "infantil"];
const nomsCurses = { trail: "Trail", expres: "Exprés", mini: "Mini", marxa: "Marxa", vertical: "Descens Vertical", infantil: "Kids" };
const nomCursaClassif = (c) => nomsCurses[c.slug] ?? majuscula(c.nom.toLowerCase());
const ordena = (llista) => [...llista].sort((a, b) => (ordreCurses.indexOf(a.slug) + 99) % 99 - (ordreCurses.indexOf(b.slug) + 99) % 99);
export const urlClassificacio = (any) => `classificacions-${any}.html`;

// "CAMPRUBÍ FONT, MARC" → "Camprubí Font, Marc" (les partícules, en minúscula)
const particules = new Set(["de", "del", "la", "les", "i", "dels", "y", "da", "van"]);
const nomPropi = (s) =>
  s
    .toLocaleLowerCase("ca")
    .replace(/[\p{L}·]+/gu, (p, pos) => (pos > 0 && particules.has(p) ? p : p.charAt(0).toLocaleUpperCase("ca") + p.slice(1)))
    .replace(/\b(d|l)'(\p{L})/gu, (m, a, b) => `${a}'${b.toLocaleUpperCase("ca")}`);

// Els tres primers de cada sexe (per posició dins del sexe; si no n'hi ha, per ordre d'arribada)
const podi = (c, sexe) =>
  c.files
    .filter((f) => f.sexe === sexe)
    .sort((a, b) => (a.posSexe ?? a.pos) - (b.posSexe ?? b.pos))
    .slice(0, 3);
const colorsPodi = ["bg-amber-400 text-amber-950", "bg-stone-300 text-stone-800", "bg-orange-300 text-orange-950"];
const llistaPodi = (c, sexe, titol) => {
  const files = podi(c, sexe);
  if (!files.length) return "";
  return `<div>
            <p class="text-xs font-semibold uppercase tracking-wide text-verdera-500">${titol}</p>
            <ol class="mt-1 space-y-1 text-sm">
              ${files
                .map(
                  (f, i) => `<li class="flex items-center gap-2"><span class="flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colorsPodi[i]}">${i + 1}</span><span class="min-w-0 flex-1 truncate text-verdera-800" title="${esc(nomPropi(f.nom))}">${esc(nomPropi(f.nom))}</span><span class="font-semibold tabular-nums text-verdera-900">${esc(f.temps)}</span></li>`
                )
                .join("")}
            </ol>
          </div>`;
};

export function classificacionsPagina({ edicio, curses, resultats }) {
  const anys = resultats
    .map((r) => {
      const targetes = ordena(r.curses)
        .map(
          (c) => `<div class="rounded-xl border border-verdera-100 p-4">
          <p class="flex items-baseline justify-between gap-2"><span class="font-display font-bold text-verdera-900">${esc(nomCursaClassif(c))}</span><span class="text-xs text-verdera-500">${c.files.length} participants</span></p>
          <div class="mt-3 space-y-3">
            ${llistaPodi(c, "F", "Dones")}
            ${llistaPodi(c, "M", "Homes")}
          </div>
        </div>`
        )
        .join("");
      return `<section class="rounded-2xl bg-white p-6 shadow-sm">
        <div class="flex flex-wrap items-baseline justify-between gap-3">
          <h2 class="font-display text-2xl font-bold text-verdera-900">${r.any}</h2>
          <a href="${urlClassificacio(r.any)}" class="text-sm font-semibold text-terra-600 hover:underline">Classificació completa →</a>
        </div>
        <div class="mt-4 grid gap-4 sm:grid-cols-2 ${["lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4"][Math.min(4, r.curses.length) - 1]}">${targetes}</div>
      </section>`;
    })
    .join("");
  const cos = `${capcaleraSimple("Classificacions", "Resultats de totes les edicions, amb els tres primers de cada cursa en dones i en homes.")}
<div class="relative mx-auto -mt-12 max-w-6xl space-y-6 px-4">
  ${anys}
  <p class="text-xs text-verdera-500">Font: classificacions oficials publicades a curses.cat.</p>
</div>`;
  return pagina({ edicio, curses, actiu: "classificacions", titol: "Classificacions", descripcio: `Classificacions i guanyadors de totes les edicions del ${edicio.nom}.`, cos });
}

export function classificacioAnyPagina({ edicio, curses, resultat, anys }) {
  const ordenades = ordena(resultat.curses);
  const selectorAnys = anys
    .map((a) => (a === resultat.any ? `<span class="rounded-full bg-white px-3 py-1 text-sm font-bold text-verdera-900">${a}</span>` : `<a href="${urlClassificacio(a)}" class="rounded-full px-3 py-1 text-sm text-verdera-100 hover:bg-white/10">${a}</a>`))
    .join("");
  const taula = (c) => `
  <section id="${esc(c.slug)}" class="scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm" data-classificacio>
    <div class="flex flex-wrap items-baseline justify-between gap-3">
      <h2 class="font-display text-2xl font-bold text-verdera-900">${esc(nomCursaClassif(c))}</h2>
      <span class="text-sm text-verdera-500">${c.files.length} participants</span>
    </div>
    ${c.slug === "marxa" ? `<p class="mt-1 text-sm text-verdera-600">La Marxa no és competitiva: els temps són orientatius.</p>` : ""}
    <div class="mt-4 overflow-x-auto">
      <table class="w-full min-w-[40rem] text-sm">
        <thead><tr class="border-b border-verdera-100 text-left text-xs uppercase tracking-wide text-verdera-500">
          <th class="py-2 pr-3 text-right">Pos.</th><th class="py-2 pr-3">Participant</th><th class="py-2 pr-3">Temps</th><th class="py-2 pr-3">Sexe</th><th class="py-2 pr-3">Categoria</th><th class="py-2">Club</th>
        </tr></thead>
        <tbody class="divide-y divide-verdera-50">
          ${c.files
            .map(
              (f) => `<tr data-sexe="${f.sexe}" data-nom="${esc(`${f.nom} ${f.club}`.toLocaleLowerCase("ca"))}"${f.pos <= 3 ? ' class="bg-terra-50/60"' : ""}>
            <td class="py-1.5 pr-3 text-right font-semibold tabular-nums text-verdera-900">${f.pos ?? "—"}</td>
            <td class="py-1.5 pr-3 font-medium text-verdera-900">${esc(nomPropi(f.nom))}</td>
            <td class="py-1.5 pr-3 tabular-nums text-verdera-800">${esc(f.temps)}</td>
            <td class="py-1.5 pr-3 text-verdera-700">${f.sexe === "F" ? "Dona" : f.sexe === "M" ? "Home" : ""}${f.posSexe ? ` <span class="text-verdera-500">(${f.posSexe})</span>` : ""}</td>
            <td class="py-1.5 pr-3 text-verdera-700">${esc(majuscula(f.cat.toLocaleLowerCase("ca")))}${f.posCat ? ` <span class="text-verdera-500">(${f.posCat})</span>` : ""}</td>
            <td class="py-1.5 text-xs text-verdera-600">${esc(f.club)}</td>
          </tr>`
            )
            .join("")}
        </tbody>
      </table>
      <p class="mt-3 hidden text-sm text-verdera-500" data-buit>Cap participant coincideix amb la cerca.</p>
    </div>
  </section>`;

  const cos = `
<section class="bg-gradient-to-b from-verdera-950 to-verdera-800 pb-24 pt-12 text-white">
  <div class="mx-auto max-w-6xl px-4">
    <a href="classificacions.html" class="text-sm text-verdera-300 hover:text-white">← Totes les edicions</a>
    <h1 class="mt-4 font-display text-4xl font-extrabold sm:text-5xl">Classificacions ${resultat.any}</h1>
    <nav class="mt-6 flex flex-wrap gap-1" aria-label="Edicions">${selectorAnys}</nav>
  </div>
</section>
<div class="relative mx-auto -mt-12 max-w-6xl space-y-6 px-4">
  <div class="sticky top-[4.25rem] z-30 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-md">
    <nav class="flex flex-wrap gap-1" aria-label="Curses">${ordenades.map((c) => `<a href="#${esc(c.slug)}" class="rounded-full bg-verdera-50 px-3 py-1 text-sm font-medium text-verdera-800 hover:bg-verdera-100">${esc(nomCursaClassif(c))}</a>`).join("")}</nav>
    <div class="ml-auto flex flex-wrap items-center gap-2">
      <div class="flex overflow-hidden rounded-full border border-verdera-200 text-sm" role="group" aria-label="Filtra per sexe">
        <button type="button" data-filtre="" class="bg-verdera-800 px-3 py-1 text-white" aria-pressed="true">Tots</button>
        <button type="button" data-filtre="F" class="px-3 py-1 text-verdera-800" aria-pressed="false">Dones</button>
        <button type="button" data-filtre="M" class="px-3 py-1 text-verdera-800" aria-pressed="false">Homes</button>
      </div>
      <input type="search" placeholder="Cerca un nom o un club" aria-label="Cerca un nom o un club" class="w-56 rounded-full border border-verdera-200 px-4 py-1 text-sm focus:border-terra-400 focus:outline-none" data-cerca>
    </div>
  </div>
  ${ordenades.map(taula).join("")}
  <p class="text-xs text-verdera-500">Font: <a href="${esc(resultat.font)}" class="underline">classificació oficial a curses.cat</a>.</p>
</div>
<script>
(() => {
  let sexe = "", cerca = "";
  const treuAccents = (s) => s.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
  const aplica = () => {
    const q = treuAccents(cerca.trim().toLowerCase());
    for (const sec of document.querySelectorAll("[data-classificacio]")) {
      let visibles = 0;
      for (const tr of sec.querySelectorAll("tbody tr")) {
        const ok = (!sexe || tr.dataset.sexe === sexe) && (!q || treuAccents(tr.dataset.nom).includes(q));
        tr.hidden = !ok;
        if (ok) visibles++;
      }
      sec.querySelector("[data-buit]").classList.toggle("hidden", visibles > 0);
    }
  };
  for (const b of document.querySelectorAll("[data-filtre]"))
    b.addEventListener("click", () => {
      sexe = b.dataset.filtre;
      for (const o of document.querySelectorAll("[data-filtre]")) {
        const actiu = o === b;
        o.setAttribute("aria-pressed", actiu);
        o.classList.toggle("bg-verdera-800", actiu);
        o.classList.toggle("text-white", actiu);
        o.classList.toggle("text-verdera-800", !actiu);
      }
      aplica();
    });
  document.querySelector("[data-cerca]").addEventListener("input", (e) => { cerca = e.target.value; aplica(); });
})();
</script>`;
  return pagina({ edicio, curses, actiu: "classificacions", titol: `Classificacions ${resultat.any}`, descripcio: `Classificacions del ${edicio.nom} ${resultat.any}: ${ordenades.map(nomCursaClassif).join(", ")}.`, cos });
}

// ---- Organitzadors i col·laboradors (data/organitzacio.json) ----
export function organitzacioPagina({ edicio, curses, organitzacio }) {
  const targeta = (e) => {
    const contingut = `
      <div class="flex h-28 items-center justify-center">
        ${e.logo ? `<img src="${esc(e.logo)}" alt="${esc(e.nom)}" class="max-h-28 max-w-full object-contain" loading="lazy">` : `<span class="flex size-20 items-center justify-center rounded-full bg-verdera-100 font-display text-2xl font-bold text-verdera-700" aria-hidden="true">${esc(e.nom.replace(/^(Ajuntament|Parc Natural) (de |del |de l'|d')?/, "").charAt(0))}</span>`}
      </div>
      <p class="mt-4 text-center text-sm font-semibold text-verdera-900">${esc(e.nom)}</p>`;
    return e.url
      ? `<a href="${esc(e.url)}" class="rounded-2xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">${contingut}</a>`
      : `<div class="rounded-2xl bg-white p-6 shadow-sm">${contingut}</div>`;
  };
  const cos = `${capcaleraSimple("Organització", `Les entitats que fan possible el ${esc(edicio.nom)}.`)}
<div class="relative mx-auto -mt-12 max-w-5xl space-y-10 px-4">
  ${organitzacio.grups
    .map(
      (g) => `<section>
    <h2 class="font-display text-2xl font-bold text-verdera-900 first:mt-0">${esc(g.titol)}</h2>
    <div class="mt-4 grid gap-6 sm:grid-cols-2 ${g.entitats.length > 2 ? "lg:grid-cols-4" : ""}">${g.entitats.map(targeta).join("")}</div>
  </section>`
    )
    .join("")}
  <p class="text-sm text-verdera-700">Contacte: <a href="mailto:${esc(edicio.organitza.correu)}" class="font-semibold text-terra-600 hover:underline">${esc(edicio.organitza.correu)}</a></p>
  ${(() => {
    const credits = organitzacio.grups.flatMap((g) => g.entitats).filter((e) => e.credit).map((e) => e.credit);
    return credits.length ? `<p class="text-xs text-verdera-500">${credits.map(esc).join(" · ")}</p>` : "";
  })()}
</div>`;
  return pagina({ edicio, curses, actiu: "organitzacio", titol: "Organització", descripcio: `Organitzadors i col·laboradors del ${edicio.nom} ${edicio.any}.`, cos });
}

// Pàgina per a les adreces que no existeixen
export function noTrobada({ edicio, curses }) {
  const classe = `${classeBoto} border border-white/40 text-white hover:bg-white/10`;
  const cos = `
<section class="relative overflow-hidden bg-gradient-to-b from-verdera-950 to-verdera-700 pb-56 pt-16 text-center text-white sm:pb-72 sm:pt-24">
  <div class="relative mx-auto max-w-2xl px-4">
    <p class="font-semibold text-terra-300">Error 404</p>
    <h1 class="mt-2 font-display text-4xl font-extrabold sm:text-6xl">T'has sortit del recorregut</h1>
    <p class="mt-4 text-lg text-verdera-100">Per aquí no hi ha cintes: aquesta pàgina no existeix o ha canviat de lloc.</p>
    <div class="mt-8 flex flex-wrap justify-center gap-3">
      ${boto("index.html", "Torna a l'inici")}
      <a href="index.html#curses" class="${classe}">Les curses</a>
      <a href="classificacions.html" class="${classe}">Classificacions</a>
    </div>
  </div>
  ${muntanyes}
</section>`;
  return pagina({ edicio, curses, titol: "Pàgina no trobada", descripcio: "Aquesta pàgina no existeix.", cos });
}
