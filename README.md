# Trail Balcó de l'Empordà — prototip de web estàtica

Prototip per substituir la web de Wix (trailbalcoemporda.wixsite.com). Les dades de cada edició són en JSON, un petit generador en Node crea les pàgines HTML i Tailwind 4 s'encarrega dels estils. Es publica a GitHub Pages i no necessita cap servidor.

## Com funciona

| Carpeta | Contingut |
| --- | --- |
| `data/edicio.json` | Any, dies, lloc, enllaç d'inscripcions (`null` mentre no s'obren), novetats, programa, informació pràctica, samarreta, organització |
| `data/curses.json` | Una entrada per cursa: distància, desnivell, preus, track, marcatge, temps màxim, avituallaments, places, edat i premis. Les llistes de productes dels avituallaments es defineixen un sol cop a `productes` |
| `data/reglament.json` | Normes comunes, protecció de dades i drets d'imatge. El resum de preus i temps de tall de cada cursa surt de `curses.json` |
| `data/organitzacio.json` | Organitzadors i col·laboradors de la pàgina `organitzacio.html`, amb el logo (a `public/img/entitats/`) i, si cal, el crèdit de la llicència |
| `data/tracks/*.gpx` | Track de cada cursa: se'n dibuixa el perfil i es pot descarregar |
| `data/classificacions.json` | Anys de les classificacions i la seva adreça a curses.cat |
| `data/classificacions/AAAA.json` | Classificacions de cada any, importades de curses.cat amb `npm run classificacions` |
| `esquemes/*.schema.json` | Esquemes dels JSON de `data/` (cada JSON hi apunta amb `$schema`): l'editor suggereix els camps, explica què és cada un i marca els errors |
| `src/importa-classificacions.mjs` | Importador de les classificacions |
| `src/plantilles.mjs` | L'HTML de cada tipus de pàgina |
| `src/build.mjs` | Llegeix les dades, les comprova i genera `dist/` |
| `src/input.css` | Tailwind amb els colors de la cursa (`terra` i `verdera`) |
| `public/` | Fitxers que es copien tal qual (logo de l'associació, logos de les entitats, imatges) |
| `propostes/` | Propostes de logo de la cursa: `node propostes/genera-logos.mjs` crea `logos.html` i un SVG per proposta. Per veure-les, `node src/serve.mjs .` i obre http://localhost:5180/propostes/logos.html |

Totes les pàgines de curses surten de la mateixa plantilla. Per això no hi pot haver contradiccions entre la capçalera i la fitxa tècnica. Si les dades no quadren, el generador s'atura abans de publicar res, per exemple si:
- un avituallament queda més enllà de la distància,
- l'avituallament final no coincideix amb la distància,
- una cursa per a menors té cervesa,
- una cursa és un dia que no forma part de l'edició,
- falta el fitxer GPX d'una cursa.

També avisa, sense aturar-se, si la longitud d'un track difereix més d'un 10 % de la distància oficial.

Quan passa el darrer dia de l'edició, surt automàticament un avís a dalt de tot de la web.

## Treballar-hi

```powershell
npm install
npm run dev
```

La web es pot provar a http://localhost:5180. `npm run build` només genera `dist/`.

Les comandes de cada dia (git, veure la web, classificacions) són a [COMANDES.md](COMANDES.md).

### Editar les dades

La manera més senzilla és amb VS Code: a l'ordinador, o al navegador prement `.` a la pàgina del repositori de GitHub (github.dev). Gràcies als esquemes de `esquemes/`, en obrir un JSON de `data/`:
- en escriure, `Ctrl+Espai` mostra els camps possibles;
- passant el ratolí per sobre d'un camp, se'n veu l'explicació;
- els errors (un preu entre cometes, una hora mal escrita, un camp mal escrit o que falta) surten subratllats en vermell, i a la pestanya **Problemes**.

Els esquemes comproven la forma de les dades. Les relacions entre fitxers (que el dia d'una cursa sigui de l'edició, que el darrer avituallament coincideixi amb la distància...) les comprova `npm run build`, i també el workflow en publicar. Si troba un error, la web publicada no canvia.

Si s'afegeix un camp nou a les dades, cal afegir-lo també a l'esquema corresponent. Si no, l'editor el marcarà com a desconegut.

Per preparar una edició nova: canvia l'any, els dies i l'enllaç d'inscripcions a `edicio.json`, i els preus i les dates a `curses.json`. Quan curses.cat publiqui la classificació, afegeix l'any i la seva adreça a `classificacions.json` i executa `npm run classificacions`. Si curses.cat corregeix una classificació, torna-la a baixar amb `npm run classificacions -- 2027`.

## Publicar

Cada push a `main` executa `.github/workflows/pages.yml`, que genera la web i la publica a GitHub Pages (https://trail.balcoemporda.cat/). Al repositori, cal triar **Settings › Pages › Source: GitHub Actions**.

### Domini propi

Com que es publica amb GitHub Actions, el domini es configura només a GitHub: no cal cap fitxer `CNAME` al repositori (amb Actions, GitHub no el fa servir).

Aquesta web és a `trail.balcoemporda.cat`, un subdomini del domini de l'associació. Els registres DNS i la configuració de les tres webs són al README de la pàgina de l'associació (`C:\Codi\BalcoEmporda`). L'adreça antiga (`enmoreta.github.io/raceWeb/`) es redirigeix sola al domini.

### Cartell i imatge per compartir

El cartell de l'edició és a `cartell`, dins d'`edicio.json`: el sencer, el reduït de la portada i la imatge que surt en compartir la web (WhatsApp, Facebook…). En preparar una edició nova, treu `cartell` fins que hi hagi el nou. El banner de la web de l'associació va a part, al seu repositori.

Sense `cartell`, en compartir la web surt `public/img/compartir.png` (1200×630). No porta cap data, perquè serveixi per a totes les edicions. Per canviar-la, edita `eines/compartir.html` i torna-la a generar:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --hide-scrollbars --user-data-dir="$env:TEMP\edge-og" --window-size=1200,630 --force-device-scale-factor=1 --screenshot="C:\Codi\TrailBalcoEmporda\public\img\compartir.png" "file:///C:/Codi/TrailBalcoEmporda/eines/compartir.html"
```

## Cercadors

En generar la web també es fan `sitemap.xml`, amb les pàgines públiques, i `robots.txt`, que diu als cercadors on és. Les pàgines noves s'hi afegeixen soles.

## Estadístiques de visites

Les tres webs (associació, Trail i Kids) envien les visites al mateix compte de GoatCounter: https://balcoemporda.goatcounter.com. Cada pàgina hi surt amb el seu domini al davant (per exemple `trail.balcoemporda.cat/mini.html`), i es pot filtrar per domini. El codi és a la constant `comptador` de `src/plantilles.mjs`.

No fa servir galetes, i les visites a `localhost` no es compten. Perquè un navegador no compti (el de qui fa la web, per exemple), s'hi ha d'obrir un cop cada web amb `#toggle-goatcounter` al final de l'adreça.

## Pendent de decidir amb l'organització

Les dades del 2027 surten de `G:\AEBalcoEmporda\Cursa\Hivern\2027`: `Reglament2027.docx` (17/11/2026), `Programa2027.docx` (25/8/2026) i els GPX. Quan no coincideixen, mana el reglament, que és més recent.

- **Data (confirmada):** dissabte 20 i diumenge 21 de febrer del 2027, com diu el reglament. `Programa2027.docx` encara diu 6 i 7 de febrer i cal corregir-lo.
- **Trail (confirmada):** 19 km i 1.500 m+. El GPX nou (`trail-…-2027_new.gpx`) fa 19,2 km i entre 1.470 i 1.570 m+, segons com es filtri l'altitud. El programa encara diu 21 km i 1.700 m+, i l'anàlisi per trams és del recorregut antic.
- **Exprés (confirmada, 12 km):** el traçat del 2027 és nou (comparat amb `expres-balco-de-lemporda-2026.gpx`, que feia 10,9 km i no passava de 465 m). Ara comparteix la primera part amb la Trail i puja fins a Sant Pere de Rodes (645 m). El GPX fa **11,8 km** i entre 880 i 950 m+. A la web s'hi posen 12 km. Cal corregir els 11 km de `Reglament2027.docx` i `Programa2027.docx`.
- **Avituallaments (confirmats):** Trail al km 6,5 (Sant Pere de Rodes), 10 (Sant Onofre) i 14 (Bosc de la Margalla). Exprés al km 6,5 (Sant Pere de Rodes) i 9,5 (Bosc de la Margalla).
- **Llocs de pas de la Trail i l'Exprés:** s'han tret dels GPX. Només hi ha els punts principals.
- **Temps de tall (confirmats):** Trail: Sant Pere de Rodes 1 h 35 min, Sant Onofre 2 h 45 min, Bosc de la Margalla 4 h. Exprés: Sant Pere de Rodes 1 h 35 min, Bosc de la Margalla 4 h. Temps màxim: Trail i Exprés 5 h, Mini 2 h, Marxa 4 h. Surten a la pàgina de cada cursa i al reglament.
- **Itinerari de la Trail:** passa per Creu Blanca entre el Bosc de la Margalla i l'arribada.
- **Mini:** 7 km (reglament i GPX). Al programa, l'avituallament final hi té cervesa: a la web no hi surt, perquè la cursa és per a menors. També cal saber de quin color són les cintes del Consell.
- **Descens Vertical:** no surt ni al reglament ni al programa del 2027, així que no és a la web.
- **Preus:** el reglament posa el mateix preu a la Trail i a l'Exprés (15 € online, 20 € presencial). Cal confirmar que és correcte.
- **Inscripcions:** encara no hi ha enllaç de curses.cat. El botó diu «Inscripcions aviat» fins que s'ompli `inscripcions` a `edicio.json`.
- **Novetats 2027:** les he redactat jo a partir dels canvis (Trail més curta, Exprés amb més desnivell, sense gots). Cal revisar-les.
- **Samarreta:** la talla és segura per a qui s'inscrigui fins al 10 de febrer. El disseny encara no està decidit, i no surt cap imatge.
- **Imatges:** hi ha el logo de l'associació (`AEBEWebApp\wwwroot\images\logo.png`). Falten el cartell i fotos.
- **Empordà Trail Series:** el 2027 la cursa no hi és, i a `edicio.json` hi ha `"circuit": null`. Si hi torna, cal posar-hi `{ "nom", "url", "text" }` i surt el bloc a la pàgina d'inici.
- **Logo de la cursa:** s'ha triat la proposta C (el dolmen), que és a `public/img/logo-cursa.svg`. Surt a la capçalera, al peu i com a icona de la pestanya. El de l'associació surt al peu, al costat d'«Organitza». És un esbós: es pot afinar o passar a un dissenyador. Per compartir a les xarxes (`og:image`) encara es fa servir el logo de l'associació en PNG, perquè les xarxes no accepten SVG.
- **Organitzadors i col·laboradors:** el logo del Fitó surt de `G:\AEBalcoEmporda\Cursa\Estiu\2021\Fito.png` (reduït a 400 px) i el de l'Ajuntament de Palau-saverdera, de `G:\AEBalcoEmporda\FestaMajor\2026`. Els escuts del Port de la Selva i de Pau són de Wikimedia Commons (amb el crèdit de la llicència a la pàgina): cal confirmar amb els ajuntaments si prefereixen el seu logo institucional. Del Parc Natural del Cap de Creus només hi ha la icona, retallada d'una imatge petita (68 px) del seu logo. Si el Parc ens en dona l'original, es veurà més definida.
- **Reglament:** està resumit. Cal decidir si hi va el text complet de cada modalitat.
- **Classificacions:** són a la web, importades de curses.cat (2019, 2020 i del 2022 al 2026). Hi ha una pàgina per any, amb cerca i filtre per sexe. El Descens Vertical i la cursa infantil no hi són perquè curses.cat no en té la classificació. La de la Mini inclou noms de menors: es publiquen igual que a curses.cat, d'acord amb el reglament.
- **Edició de les dades sense programar:** es pot fer directament a GitHub o amb una pàgina d'administració que fa un commit amb l'API de GitHub, com la de l'app de verbs (`Pages/Publicar.razor`).
