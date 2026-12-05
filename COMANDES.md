# Comandes habituals

Comandes per treballar amb la web des de PowerShell. Les marques entre `<` i `>` s'han de substituir cada vegada, **traient també els `<` `>`**:

| Marca | Què hi va | Exemple |
| --- | --- | --- |
| `<PosarCommitSubject>` | Frase curta que digui què has canviat | `Preus de la Trail 2027` |
| `<PosarFitxer>` | Camí d'un fitxer del projecte | `data/curses.json` |
| `<PosarAny>` | Any d'una classificació | `2027` |

Totes les comandes porten `-C C:\Codi\TrailBalcoEmporda`, així que funcionen des de qualsevol carpeta.

## Abans de començar

Si algú ha canviat alguna cosa a GitHub (des de la web o des d'un altre ordinador), baixa-ho **abans de tocar cap fitxer**:

```powershell
git -C C:\Codi\TrailBalcoEmporda pull
```

Si ja has començat a editar i git no et deixa fer el `pull` (et parla de `stash`), no passa res: segueix els passos de [Publicar els canvis](#publicar-els-canvis), que fan el `pull` després del commit.

Perquè el `pull` no creï commits «Merge…» quan hi ha canvis a GitHub, configura-ho un sol cop:

```powershell
git -C C:\Codi\TrailBalcoEmporda config pull.rebase true
```

## Veure la web al teu ordinador

Genera la web i engega el servidor a http://localhost:5180. Per aturar-lo, `Ctrl+C`.

```powershell
cd C:\Codi\TrailBalcoEmporda; npm run dev
```

Si el generador troba errors a les dades, s'atura i diu quin fitxer i quin camp cal arreglar.

## Publicar els canvis

1. Mira què has canviat:

```powershell
git -C C:\Codi\TrailBalcoEmporda status
```

2. Desa tots els canvis en un commit:

```powershell
git -C C:\Codi\TrailBalcoEmporda add .
```

```powershell
git -C C:\Codi\TrailBalcoEmporda commit -m "<PosarCommitSubject>"
```

3. Baixa el que hi hagi de nou a GitHub. El teu commit queda al damunt:

```powershell
git -C C:\Codi\TrailBalcoEmporda pull --rebase
```

Si diu que hi ha un **conflicte** (algú ha canviat les mateixes línies que tu), no facis res més i demana ajuda. Per tornar a com estava abans del `pull`:

```powershell
git -C C:\Codi\TrailBalcoEmporda rebase --abort
```

4. Puja'ls a GitHub. En un parell de minuts la web queda publicada a https://enmoreta.github.io/raceWeb/:

```powershell
git -C C:\Codi\TrailBalcoEmporda push
```

Per veure si la publicació ha anat bé: https://github.com/enmoreta/raceWeb/actions (en verd, bé; en vermell, entra-hi i mira l'error).

## Classificacions

Baixar de curses.cat els anys de `data/classificacions.json` que encara no hi són:

```powershell
cd C:\Codi\TrailBalcoEmporda; npm run classificacions
```

Tornar a baixar un any (per exemple, si curses.cat l'ha corregit):

```powershell
cd C:\Codi\TrailBalcoEmporda; npm run classificacions -- <PosarAny>
```

## Si t'has equivocat

Veure exactament què has canviat d'un fitxer:

```powershell
git -C C:\Codi\TrailBalcoEmporda diff <PosarFitxer>
```

Desfer els canvis d'un fitxer que encara **no** has desat en un commit (es perden):

```powershell
git -C C:\Codi\TrailBalcoEmporda restore <PosarFitxer>
```

Veure els últims commits:

```powershell
git -C C:\Codi\TrailBalcoEmporda log --oneline -10
```

Si ja has fet el push i vols tornar enrere, no esborris res: demana-ho, que es fa amb un commit nou que desfà l'anterior.
