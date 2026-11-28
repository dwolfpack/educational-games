#!/usr/bin/env node
/* Playwright gauntlet for Pirate Trader v2.
 * Run from the repo root:  NODE_PATH=$(npm root -g) node games/pirate-trader/tests/e2e.js [screenshotDir]
 * Starts its own static server; uses the preinstalled Chromium. */
"use strict";
const path = require("path"), http = require("http"), fs = require("fs");
const { chromium, devices } = require("playwright");

const ROOT = path.resolve(__dirname, "../../..");
const SHOTS = process.argv[2] || path.join(__dirname, "screens");
fs.mkdirSync(SHOTS, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".json": "application/json" };
const server = http.createServer((req, res) => {
  let p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" }); res.end(d); });
}).listen(0);
const BASE = `http://localhost:${server.address().port}/games/pirate-trader/`;

const failures = [];
function check(cond, msg) { if (!cond) { failures.push(msg); console.log("  ✗ " + msg); } else console.log("  ✓ " + msg); }
async function noOverflow(page, label) { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); check(o <= 0, `${label}: no horizontal overflow (${o}px)`); }
const st = (page) => page.evaluate(() => window.__pirate.state);
const active = (s) => s.fleet.find((x) => x.id === s.active);
async function clearModals(page, max = 12) {
  for (let i = 0; i < max; i++) {
    await page.waitForTimeout(160);
    if (!(await page.$(".ge-modal"))) return;
    const pay = await page.$("#pirate-pay");
    if (pay) await pay.click(); else await page.click(".ge-modal .ge-modal-actions .ge-btn >> nth=0");
  }
}
async function waitVoyage(page) {
  await page.waitForSelector("#voyage:not([hidden])", { timeout: 4000 }).catch(() => {});
  await page.waitForSelector("#voyage", { state: "hidden", timeout: 10000 });
}
async function barFits(page, label) {
  const bad = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll(".ge-bar:not([hidden]) .ge-btn").forEach((b) => { const r = b.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1 || b.scrollWidth > b.clientWidth + 2) out.push(b.id); });
    return out;
  });
  check(bad.length === 0, `${label}: bottom-bar buttons fit on screen ${bad.join(" ")}`);
}
async function tapBoxesOK(page, label) {
  // every visible game button ≥44×44 (the site-wide side tab is checked by the kit's own test)
  const small = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll("button, a.ge-icon-btn").forEach((b) => {
      if (b.closest("#ek-dock")) return;
      const r = b.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.width < 44 || r.height < 44) out.push((b.id || b.className || b.textContent).toString().slice(0, 30) + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    return out;
  });
  check(small.length === 0, `${label}: all tap targets ≥44px ${small.length ? "(" + small.join("; ") + ")" : ""}`);
}
async function seed(page, mutate) {
  await page.evaluate((src) => { const s = window.__pirate.state; (new Function("s", src))(s); localStorage.setItem("pirate-trader-v1", JSON.stringify(s)); }, mutate);
  await page.reload(); await page.waitForTimeout(300);
}

(async () => {
  const browser = await chromium.launch();

  /* ---------------- mobile core loop ---------------- */
  console.log("Mobile (iPhone 13, touch):");
  const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE);
  await page.waitForSelector(".ge-modal");
  await page.screenshot({ path: path.join(SHOTS, "mobile-1-tutorial.png") });
  await page.click(".ge-modal .ge-btn");
  await page.waitForTimeout(200);
  let s = await st(page);
  check(s.v === 2 && s.fleet.length === 1 && active(s).port === "lisbon" && s.money === 150, "new game: one sloop in Lisbon with 🪙150");
  check((await page.$$("#hold .slot")).length === 20 && (await page.$$("#hold .slot.empty")).length === 20, "the hold shows 20 empty slots");
  await noOverflow(page, "port"); await tapBoxesOK(page, "port"); await barFits(page, "port");

  // buy: the hold and manifest show the cargo
  await page.tap("[data-qty='1']");
  const price = Number((await page.textContent("[data-buy='sugar'] b")).replace(/\D/g, ""));
  await page.tap("[data-buy='sugar']");
  s = await st(page);
  check(s.money === 150 - price && active(s).cargo.sugar === 1, `buy ×1 sugar costs the shown price (🪙${price})`);
  check((await page.$$("#hold .slot:not(.empty)")).length === 1, "one crate appears in the hold");
  check((await page.textContent("#manifest")).includes("סוכר"), "the manifest lists sugar with what was paid");
  await page.tap("[data-qty='5']"); await page.tap("[data-buy='sugar']");
  s = await st(page);
  check(active(s).cargo.sugar === 6, `buy ×5 adds five more sugar (${active(s).cargo.sugar} units)`);
  check((await page.$$("#stage-ship rect[rx='2']")).length > 0, "crates are drawn on the ship's deck");
  await page.screenshot({ path: path.join(SHOTS, "mobile-2-cargo.png"), fullPage: true });

  // sail with the map animation
  await page.tap("#btn-map");
  await page.waitForSelector("#dests .dest");
  await page.tap("[data-dest='alexandria']");
  check(!!(await page.$("#map .map-route.plan")), "the planned route is drawn on the map");
  check((await page.$$("#map .map-ship")).length === 1, "the ship is drawn on the map");
  await noOverflow(page, "map"); await barFits(page, "map");
  await page.tap("#btn-sail");
  await page.waitForSelector("#voyage:not([hidden])");
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOTS, "mobile-3-voyage.png") });
  check(!!(await page.$("#voyage-map .map-ship")), "the voyage plays on a zoomed map with the ship moving");
  await waitVoyage(page); await clearModals(page);
  s = await st(page);
  check(active(s).port === "alexandria" && s.day > 1, `arrived in Alexandria on day ${s.day}`);
  check(s.ledger.some((e) => e.k === "fees"), "a harbour fee was paid on arrival");

  // quiz
  const q = active(s).quiz;
  if (q && !q.done) {
    const before = s.money;
    await page.tap(`[data-quiz='eg']`);
    s = await st(page);
    check(s.money === before + 15, "correct quiz answer pays a 🪙15 tip");
  }
  // sell
  const m0 = s.money;
  await page.tap("#qty-max"); await page.tap("[data-sell='sugar']");
  s = await st(page);
  check(active(s).cargo.sugar === 0 && s.money > m0, `sold the sugar (+🪙${s.money - m0})`);
  await page.screenshot({ path: path.join(SHOTS, "mobile-4-arrived.png"), fullPage: true });

  // office: news, contracts, bank, ledger
  await page.tap("#btn-office");
  await page.waitForSelector(".otabs");
  await page.waitForTimeout(450); // let the modal finish its opening animation
  await tapBoxesOK(page, "office");
  await page.tap("[data-tab='contracts']");
  const offer = await page.$("[data-take]");
  check(!!offer, "the contracts tab offers delivery contracts");
  if (offer) { await offer.tap(); s = await st(page); check(s.contracts.some((c) => c.status === "active"), "taking a contract makes it active"); }
  await page.screenshot({ path: path.join(SHOTS, "mobile-5-contracts.png") });
  await page.tap("[data-tab='bank']");
  const mb = s.money;
  await page.tap("[data-borrow='500']");
  s = await st(page);
  check(s.money === mb + 500 && s.debt === 550, "borrowing 🪙500 adds 500 coins and 550 debt");
  check(await page.isVisible("#debt-chip"), "the debt shows in the top bar");
  await page.screenshot({ path: path.join(SHOTS, "mobile-6-bank.png") });
  await page.tap("[data-repay]");
  await page.tap("[data-tab='ledger']");
  check((await page.$$(".ledger")).length === 2, "the ledger shows the last 7 days and all time");
  await page.screenshot({ path: path.join(SHOTS, "mobile-7-ledger.png") });
  await page.keyboard.press("Escape");

  // a second ship: both sail at once, ⏩ fast-forwards to the first arrival
  await seed(page, "s.money = 4000; s.debt = 0;");
  await page.tap("#btn-yard");
  await page.waitForSelector("[data-buyship='clipper']:not([disabled])");
  await page.waitForTimeout(450);
  await tapBoxesOK(page, "shipyard");
  await page.screenshot({ path: path.join(SHOTS, "mobile-8-shipyard.png") });
  await page.tap("[data-buyship='clipper']");
  await clearModals(page);
  s = await st(page);
  check(s.fleet.length === 2 && s.money === 2200 && active(s).type === "clipper", "buying a clipper adds a second ship and selects it");
  check((await page.$$(".fleet-ship")).length === 2, "the fleet bar shows both ships");
  await page.tap("#btn-map"); await page.tap("[data-dest='london']"); await page.tap("#btn-sail");
  await page.waitForTimeout(300);
  s = await st(page);
  check(s.fleet.filter((x) => x.sea).length === 1 && !active(s).sea, "after the clipper sails, the other ship is ready to trade");
  check(await page.isVisible(".fleet-ship.sea"), "the sailing ship shows its voyage in the fleet bar");
  await page.screenshot({ path: path.join(SHOTS, "mobile-9-fleet.png"), fullPage: true });
  await page.tap("#btn-map"); await page.tap("[data-dest='kingston']"); await page.tap("#btn-sail");
  await waitVoyage(page); await clearModals(page);
  s = await st(page);
  check(s.fleet.filter((x) => x.sea).length === 1, "⏩ stops at the first arrival while the other ship is still at sea");
  check(!active(s).sea, "the ship that arrived is selected");
  await noOverflow(page, "fleet"); await barFits(page, "fleet");

  // reload keeps everything
  const saved = await st(page);
  await page.reload(); await page.waitForTimeout(300);
  s = await st(page);
  check(s.money === saved.money && s.day === saved.day && s.fleet.length === 2, "reload restores the saved fleet");
  check(!(await page.$(".ge-modal")), "no tutorial on returning players");

  await page.tap("#btn-lang");
  check((await page.evaluate(() => document.documentElement.dir)) === "ltr", "language toggle switches to English (ltr)");
  await page.screenshot({ path: path.join(SHOTS, "mobile-10-english.png"), fullPage: true });
  await noOverflow(page, "english port"); await barFits(page, "english port");

  await page.waitForTimeout(800);
  const swReady = await page.evaluate(async () => { if (!navigator.serviceWorker) return false; const r = await navigator.serviceWorker.ready; return !!r.active; });
  check(swReady, "service worker is active");
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector("#goods .good, #seabox:not([hidden])");
  check(true, "game loads while offline");
  await ctx.setOffline(false);
  check(errors.length === 0, `no console errors on mobile ${errors.length ? JSON.stringify(errors) : ""}`);
  await ctx.close();

  /* ---------------- v1 save is migrated ---------------- */
  console.log("Old save:");
  const ctxM = await browser.newContext({ ...devices["iPhone 13"] });
  const pm = await ctxM.newPage();
  const merr = []; pm.on("pageerror", (e) => merr.push(e.message));
  await pm.goto(BASE);
  await pm.evaluate(() => {
    const v1 = { v: 1, day: 37, money: 812, port: "london", cargo: { sugar: 0, coffee: 4, cocoa: 0, tea: 12, spices: 0, silk: 0, gems: 1 }, paid: { sugar: 0, coffee: 20, cocoa: 0, tea: 30, spices: 0, silk: 0, gems: 100 },
      up: { hold: 2, sails: 1, cannons: 0, hull: 1, charts: 1 }, shipValue: 1988, market: window.__pirate.state.market, pending: null, quiz: null, milestone: 2, won: false, visited: { lisbon: true, london: true }, stats: { voyages: 9, trades: 30, fish: 2, earned: 4000 } };
    localStorage.setItem("pirate-trader-v1", JSON.stringify(v1));
  });
  await pm.reload(); await pm.waitForTimeout(300);
  const ms = await st(pm);
  check(ms.v === 2 && ms.money === 812 && ms.day === 37 && ms.fleet[0].port === "london" && ms.fleet[0].cargo.tea === 12 && ms.charts, "a v1 save keeps its money, day, port, cargo and charts");
  check(!(await pm.$(".ge-modal")), "no tutorial for a migrated player");
  check(merr.length === 0, "no errors loading an old save");
  await ctxM.close();

  /* ---------------- pirates via crafted save ---------------- */
  console.log("Pirate encounter:");
  const ctxP = await browser.newContext({ ...devices["iPhone 13"] });
  const pp = await ctxP.newPage();
  const perr = []; pp.on("pageerror", (e) => perr.push(e.message));
  await pp.goto(BASE);
  await seed(pp, "s.money = 400; const x = s.fleet[0]; x.sea = { from: 'lisbon', to: 'london', depart: s.day - 2, arrive: s.day }; x.port = null; s.pending = { type: 'pirates', ship: x.id, to: 'london', toll: 48, loot: 60 };");
  await pp.waitForSelector("#pirate-pay");
  await pp.screenshot({ path: path.join(SHOTS, "mobile-11-pirates.png") });
  await pp.tap("#pirate-pay");
  await clearModals(pp);
  const ps = await st(pp);
  const fee = 2;
  check(ps.money === 400 - 48 - fee && ps.fleet[0].port === "london" && !ps.pending, "paying the toll costs the toll (plus the harbour fee) and completes the voyage");
  check(perr.length === 0, "no errors in pirate flow");
  await ctxP.close();

  /* ---------------- blocked storage ---------------- */
  console.log("Blocked storage:");
  const ctxB = await browser.newContext({ ...devices["iPhone 13"] });
  await ctxB.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
  const pb = await ctxB.newPage();
  const berr = []; pb.on("pageerror", (e) => berr.push(e.message));
  await pb.goto(BASE);
  await pb.waitForSelector(".ge-modal");
  await pb.click(".ge-modal .ge-btn");
  await pb.tap("[data-buy='sugar']");
  const bs = await st(pb);
  check(bs.fleet[0].cargo.sugar === 1, "game is playable when storage is blocked");
  check(berr.length === 0, `no page errors with blocked storage ${berr.join(" ")}`);
  await ctxB.close();

  /* ---------------- desktop ---------------- */
  console.log("Desktop (1280x800):");
  const ctxD = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pd = await ctxD.newPage();
  const derr = [];
  pd.on("console", (m) => { if (m.type() === "error") derr.push(m.text()); });
  pd.on("pageerror", (e) => derr.push(e.message));
  await pd.goto(BASE);
  await pd.click(".ge-modal .ge-btn");
  await pd.click("[data-buy='sugar']");
  await pd.screenshot({ path: path.join(SHOTS, "desktop-1-port.png"), fullPage: true });
  await noOverflow(pd, "desktop port");
  await pd.click("#btn-map"); await pd.click("[data-dest='london']");
  await pd.screenshot({ path: path.join(SHOTS, "desktop-2-map.png"), fullPage: true });
  await pd.click("#btn-back"); await pd.click("#btn-office");
  await pd.screenshot({ path: path.join(SHOTS, "desktop-3-office.png") });
  await pd.keyboard.press("Escape");
  check(derr.length === 0, `no console errors on desktop ${derr.join(" ")}`);
  await ctxD.close();

  await browser.close(); server.close();
  if (failures.length) { console.log(`\nFAIL (${failures.length})`); process.exit(1); }
  console.log("\nPASS: Playwright gauntlet");
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
