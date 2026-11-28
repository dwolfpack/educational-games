import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, statSync } from "fs";
import { execFileSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stage = path.join(root, "dist", "stage");
const zipPath = path.join(root, "dist", "wolfpack-silk-road.zip");

rmSync(path.join(root, "dist"), { recursive: true, force: true });
mkdirSync(stage, { recursive: true });

for (const name of ["play.html", "how-to-play.html", "guide.html", "product.config.js", "manifest.webmanifest", "css", "js", "assets"]) {
  cpSync(path.join(root, name), path.join(stage, name), { recursive: true });
}
rmSync(path.join(stage, "assets", "screens"), { recursive: true, force: true });

const cfgPath = path.join(stage, "product.config.js");
const original = readFileSync(path.join(root, "product.config.js"), "utf8");
let cfg = readFileSync(cfgPath, "utf8");
if (!cfg.includes('edition: "demo"')) {
  console.error("product.config.js is missing edition: \"demo\". Refusing to build.");
  process.exit(1);
}
cfg = cfg.replace('edition: "demo"', 'edition: "full"');
if (cfg.includes('edition: "demo"')) {
  console.error("Could not switch the zip to the full edition.");
  process.exit(1);
}
writeFileSync(cfgPath, cfg);
if (readFileSync(path.join(root, "product.config.js"), "utf8") !== original) {
  console.error("Build changed the source config. That must not happen.");
  process.exit(1);
}

const welcome = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wolfpack Silk Road</title>
<link rel="icon" href="assets/logo-mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/pages.css">
</head>
<body class="page">
<div class="page-wrap">
  <div class="brand">
    <img src="assets/logo-mark.svg" alt="" width="72" height="84">
    <span><strong>WOLFPACK</strong><small>RUN TOGETHER</small></span>
  </div>
  <h1>Wolfpack Silk Road is ready</h1>
  <p>This is the full game. It runs in your browser from this folder. You can disconnect from the internet.</p>
  <div class="actions">
    <a class="btn btn-primary" href="play.html">Play</a>
    <a class="btn btn-ghost" href="how-to-play.html">How to play</a>
    <a class="btn btn-ghost" href="guide.html">Parent and teacher guide</a>
  </div>
  <p>If a click does nothing, open <b>play.html</b> with Chrome, Edge, Safari, or Firefox. Do not run the files from inside the zip. Unzip first.</p>
</div>
</body>
</html>
`;
writeFileSync(path.join(stage, "index.html"), welcome);
writeFileSync(path.join(stage, "START-HERE.txt"), [
  "Wolfpack Silk Road",
  "Run Together",
  "",
  "1. Unzip this folder if you have not already.",
  "2. Open index.html in Chrome, Edge, Safari, or Firefox.",
  "3. Click Play.",
  "",
  "The game works offline. Progress is saved in that browser.",
  "How to play is in how-to-play.html.",
  "The parent and teacher guide is in guide.html (you can print it).",
  ""
].join("\n"));

mkdirSync(path.dirname(zipPath), { recursive: true });
execFileSync("zip", ["-r", "-X", "-q", zipPath, "."], { cwd: stage });
const size = statSync(zipPath).size;
console.log("Wrote " + zipPath + " (" + size + " bytes)");
console.log("Source edition is still demo. Zip edition is full.");
