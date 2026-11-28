# Educational Games

All of the kids' learning games in one place, published as one site on GitHub Pages.
The hub at the site root (`index.html`) links to every game, in Hebrew and English.

| Folder | Game | Stack |
|---|---|---|
| `geo-kids/` | מסע סביב העולם · countries, capitals, flags | static |
| `geo-game-il/` | Map of Israel · drag places onto a silent map | Vite + TypeScript |
| `math-kingdom/` | ממלכת המספרים והצורות · 18 maths & geometry games | static |
| `word-islands/` | Word Islands · English vocabulary, ages 5–10 | Vite + React |
| `games/` | Trading games (Pirate Trader, Merchant Caravan, Lemonade Empire, Island Shop, Kids Market) and Sky Rescue (3D) | static, offline PWAs |
| `wolfpack-silk-road/` | Wolfpack Silk Road, English paid edition of Merchant Caravan ($5, demo on the site) | static |
| `workshop/` | Games made with Game Workshop (the Claude artifact) | single HTML files |

`geo-game-il`, `word-islands` and `math-kingdom` were imported from their own repos with
`git subtree`, so their full history is here.

## Run locally

```bash
python3 -m http.server 8000      # static games and the hub
cd geo-game-il && npm install && npm run dev
cd word-islands && npm install && npm run dev
```

## Tests

```bash
node scripts/validate-countries-data.js
cd geo-game-il && npm test
cd word-islands && npm test
NODE_PATH=$(npm root -g) node games/<name>/tests/e2e.js
```

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`: it tests and builds the two Vite apps,
copies everything into `_site/`, and publishes it. Enable Pages once under
Settings → Pages → Source: **GitHub Actions**.

## Adding a game from Game Workshop

See [`workshop/README.md`](workshop/README.md).
