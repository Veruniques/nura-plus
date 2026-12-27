# NURA+ web

Návrh webu pro plechovky NURA+. Žízeň si nevybírá. Ty ano.

Čisté HTML, CSS a JavaScript, bez buildu.

## Spuštění

```sh
python3 -m http.server 8000
```

Pak otevři http://localhost:8000. Dvojklik na `index.html` nestačí, přes `file://` se nemusí načíst fonty.

## Co je kde

| Soubor | Obsah |
|---|---|
| `lang.js` | všechny texty CZ / SK / EN, i slovenský a anglický potisk plechovek |
| `quiz.js` | kalkulačka „Která je pro mě?“: otázky, důvody a body ve třech jazycích |
| `can.js` | grafika etikety (český potisk) a 3D model plechovky |
| `fx.js` | světlo, stíny, odraz, prach, zrno a barvy; síla efektů je nahoře v `LOOK` |
| `site.js` | ovládání, scroll, detail, formulář; barvy příchutí jsou v `F` |
| `styles.css` | rozvržení a typografie |
| `*-predek.webp` | miniatury plechovek a záloha pro prohlížeče bez WebGL |

Český text je i přímo v `index.html`, aby byl vidět před načtením skriptů. Při změně uprav obě místa.

## Knihovny

[three.js](https://threejs.org) r159 (MIT) a písmo [Jost](https://github.com/indestructible-type/Jost) (SIL OFL 1.1), obojí přiložené.
