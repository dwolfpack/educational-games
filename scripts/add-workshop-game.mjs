#!/usr/bin/env node
// Adds a game downloaded from Game Workshop to workshop/<slug>/index.html
// and lists it in workshop/games.json, which the hub page reads.
//
//   node scripts/add-workshop-game.mjs ~/Downloads/capital-catch.html "Capital Catch" 🌍 "Geography"
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const [file, title, emoji = "🎮", subject = ""] = process.argv.slice(2);
if (!file || !title) {
  console.error('Usage: node scripts/add-workshop-game.mjs <game.html> "<Title>" [emoji] [subject]');
  process.exit(1);
}
const html = readFileSync(file, "utf8");
if (!/<\/html>/i.test(html)) { console.error(`${basename(file)} doesn't look like a complete HTML game.`); process.exit(1); }

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "game-" + Date.now().toString(36);
const dir = join(root, "workshop", slug);
const listPath = join(root, "workshop", "games.json");
const list = existsSync(listPath) ? JSON.parse(readFileSync(listPath, "utf8")) : [];

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "index.html"), html);
const entry = { slug, title, emoji, subject, added: new Date().toISOString().slice(0, 10) };
const i = list.findIndex((g) => g.slug === slug);
if (i >= 0) list[i] = { ...list[i], ...entry }; else list.push(entry);
writeFileSync(listPath, JSON.stringify(list, null, 2) + "\n");
console.log(`${i >= 0 ? "Updated" : "Added"} workshop/${slug}/ — commit and push to publish it.`);
