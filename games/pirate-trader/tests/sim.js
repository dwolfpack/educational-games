#!/usr/bin/env node
/* Economy gauntlet for Pirate Trader v2.
 * 1,000 seeded playthroughs (500 random, 500 "sensible kid" with a fleet) driven
 * through the real logic.js API, plus v1-save migration and feature checks.
 * Exits non-zero on any failure. */
"use strict";
const L = require("../logic.js");

function rngFrom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clone = (s) => JSON.parse(JSON.stringify(s));
const failures = [];
function fail(msg) { if (failures.length < 25) failures.push(msg); }
const MAX_SECONDS = 60 * 60;

function timeFor(a, events) {
  let t = L.TIME[a.type] || 2;
  if (events.some((e) => ["storm", "pirates", "treasure", "dolphins", "tailwind"].includes(e.kind))) t += L.TIME.event;
  if (events.some((e) => e.kind === "arrived")) t += L.TIME.portThink;
  return t;
}

/* ---------- invariants ---------- */
function checkState(s, tag) {
  if (!(s.money >= 0) || !Number.isFinite(s.money)) fail(`${tag}: bad money ${s.money}`);
  if (!(s.debt >= 0) || !Number.isFinite(s.debt)) fail(`${tag}: bad debt ${s.debt}`);
  if (!L.ship(s, s.active)) fail(`${tag}: active ship missing`);
  for (const sh of s.fleet) {
    if (L.cargoCount(s, sh) > L.capacity(s, sh)) fail(`${tag}: ${sh.id} cargo over capacity`);
    if (!!sh.sea === !!sh.port) fail(`${tag}: ${sh.id} must be either docked or at sea`);
    if (sh.sea && !(sh.sea.arrive > s.day - 1)) fail(`${tag}: ${sh.id} overdue at sea (arrive ${sh.sea.arrive}, day ${s.day}) without pirates`);
    for (const g of L.GOODS) {
      if (sh.cargo[g.id] < 0 || !Number.isInteger(sh.cargo[g.id])) fail(`${tag}: bad cargo ${g.id}`);
      if (sh.port) { const b = L.buyPrice(s, sh.port, g.id), sp = L.sellPrice(s, sh.port, g.id); if (!(sp < b)) fail(`${tag}: sell ${sp} >= buy ${b} for ${g.id} at ${sh.port}`); }
    }
  }
  if (s.contracts.filter((c) => c.status === "active").length > L.CFG.contractMax) fail(`${tag}: too many active contracts`);
  if (s.news.length > L.CFG.newsMax) fail(`${tag}: too many news stories`);
  // No dead ends: there is always something to do that eventually earns money.
  const acts = L.actions(s);
  if (!acts.length) fail(`${tag}: no legal actions`);
  if (!acts.some((a) => ["fish", "pirates", "wait", "select"].includes(a.type))) fail(`${tag}: stuck (no fish/wait/select)`);
}
function probeRoundTrip(s, rng, tag) {
  if (s.pending || !L.docked(L.activeShip(s))) return;
  for (const g of L.GOODS) {
    const c = clone(s), before = c.money, held = L.activeShip(s).cargo[g.id];
    L.apply(c, { type: "buy", good: g.id, qty: 999 }, rng);
    L.apply(c, { type: "sell", good: g.id, qty: 999 }, rng);
    if (held === 0 && c.money > before) fail(`${tag}: round-trip profit on ${g.id}`);
  }
}

/* ---------- players ---------- */
function randomPlayer(seed) {
  const rng = rngFrom(seed), s = L.newGame(rng);
  for (let i = 0; i < 1500; i++) {
    const acts = L.actions(s);
    const a = acts[Math.floor(rng() * acts.length)];
    L.apply(s, a, rng);
    if (i % 25 === 0) { checkState(s, `random#${seed} step ${i}`); probeRoundTrip(s, rng, `random#${seed}`); }
  }
  checkState(s, `random#${seed} end`);
}

function bestRun(s, sh) {
  // best (good, destination) by profit per day, same estimate as the v1 gauntlet:
  // current prices at the destination, ~half the price impact on both ends, and
  // keep enough coins for the voyage itself.
  let best = null;
  for (const p of L.PORTS) {
    if (p.id === sh.port || !L.portOpen(s, p.id) || !L.canAffordVoyage(s, p.id, sh)) continue;
    const days = L.voyageDays(s, sh.port, p.id, sh), cost = days * L.dailySupplies(s, sh);
    for (const g of L.GOODS) {
      const buy = L.buyPrice(s, sh.port, g.id), sell = L.sellPrice(s, p.id, g.id);
      const units = Math.max(0, Math.min(L.maxBuy(s, g.id, sh), Math.floor((s.money - cost) / buy)));
      const est = units * (sell * (1 - 0.01 * units) - buy * (1 + 0.01 * units)) - cost;
      const score = est / (days + 1);
      if (!best || score > best.score) best = { to: p.id, good: g.id, score, n: units };
    }
  }
  return best;
}
function sensiblePlayer(seed, opts) {
  const rng = rngFrom(seed), s = L.newGame(rng);
  let secs = 0, reached = {}, maxFleet = 1, usedLoan = false, contractsDone = 0;
  const step = (a) => { const r = L.apply(s, a, rng); secs += timeFor(a, r.events); r.events.forEach((e) => { if (e.kind === "milestone") reached[e.index] = secs; if (e.kind === "delivered") contractsDone++; }); return r; };
  while (secs < MAX_SECONDS) {
    if (s.pending) { const ps = L.ship(s, s.pending.ship); step({ type: "pirates", choice: L.fightChance(s, ps) > 0.5 ? "fight" : L.fleeChance(s, ps) > 0.6 ? "flee" : "pay" }); continue; }
    const sh = L.activeShip(s);
    if (!L.docked(sh)) {
      const d = s.fleet.find((x) => L.docked(x));
      if (d) { step({ type: "select", ship: d.id }); continue; }
      step({ type: "wait" }); continue;
    }
    if (sh.quiz && !sh.quiz.done) step({ type: "quiz", answer: rng() < 0.75 ? L.PORT_BY_ID[sh.quiz.port].code : sh.quiz.options[0] });
    s.contracts.filter((c) => L.deliverable(s, c, sh)).forEach((c) => step({ type: "deliver", contract: c.id }));
    for (const g of L.GOODS) if (sh.cargo[g.id] > 0 && L.sellPrice(s, sh.port, g.id) >= sh.paid[g.id]) step({ type: "sell", good: g.id, qty: sh.cargo[g.id] });
    // invest
    if (opts.fleet && s.money > 4500 && s.fleet.length < 4) step({ type: "buyShip", ship: s.fleet.length >= 2 ? "brig" : "clipper" });
    if (opts.loans && !usedLoan && s.fleet.length === 1 && L.netWorth(s) > 1500 && L.loanLimit(s) >= 1200) { step({ type: "borrow", amount: 1200 }); usedLoan = true; step({ type: "buyShip", ship: "clipper" }); }
    if (s.debt > 0 && s.money > s.debt + 600) step({ type: "repay", amount: Math.ceil(s.debt) });
    if (!s.charts && s.money > 2500) step({ type: "upgrade", which: "charts" });
    if (sh.up.hold < 6 && s.money > L.upgradeCost(s, "hold", sh) * 3) step({ type: "upgrade", which: "hold" });
    // take a contract now and then
    const offer = s.contracts.find((c) => c.status === "offer");
    if (opts.contracts && offer && s.contracts.filter((c) => c.status === "active").length < 2 && rng() < 0.3) step({ type: "take", contract: offer.id });
    const run = bestRun(s, sh);
    if (!run || run.score <= 0) { step({ type: "fish" }); continue; }
    if (run.n > 0) step({ type: "buy", good: run.good, qty: run.n });
    step({ type: "sail", to: run.to });
    maxFleet = Math.max(maxFleet, s.fleet.length);
    checkState(s, `kid#${seed}`);
  }
  return { reached, maxFleet, usedLoan, contractsDone, final: L.netWorth(s), s };
}

/* ---------- run ---------- */
for (let i = 1; i <= 500; i++) randomPlayer(i);
const results = [];
for (let i = 1; i <= 500; i++) results.push(sensiblePlayer(1000 + i, { fleet: true, loans: i % 2 === 0, contracts: true }));
const median = (xs) => { const a = xs.filter((x) => x != null).sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : null; };
const share = (f) => results.filter(f).length / results.length;
const m0 = median(results.map((r) => r.reached[0])), m1 = median(results.map((r) => r.reached[1])), m3 = median(results.map((r) => r.reached[3]));
console.log(`first goal 🪙500 median ${(m0 / 60).toFixed(1)} min · 🪙2,000 ${(m1 / 60).toFixed(1)} min · 🪙10,000 ${m3 ? (m3 / 60).toFixed(1) + " min" : "—"}`);
console.log(`reached 🪙2,000 in an hour: ${(share((r) => r.reached[1] != null) * 100).toFixed(0)}% · bought a 2nd ship: ${(share((r) => r.maxFleet >= 2) * 100).toFixed(0)}% · delivered a contract: ${(share((r) => r.contractsDone > 0) * 100).toFixed(0)}%`);
if (!(m0 > 60 && m0 < 8 * 60)) fail(`first goal pacing off: median ${m0}s`);
if (!(m1 > 4 * 60 && m1 < 25 * 60)) fail(`🪙2,000 pacing off: median ${m1}s`);
if (share((r) => r.reached[1] != null) < 0.9) fail("fewer than 90% of sensible players reach 🪙2,000 within an hour");
if (share((r) => r.maxFleet >= 2) < 0.5) fail("fewer than half of sensible players ever afford a second ship");
if (share((r) => r.contractsDone > 0) < 0.3) fail("contracts are almost never deliverable");
// Players who borrowed shouldn't end up worse than those who didn't, on average (loans are a tool, not a trap).
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const loaners = results.filter((r) => r.usedLoan), savers = results.filter((r, i) => i % 2 === 0);
if (loaners.length && avg(loaners.map((r) => r.final)) < 0.6 * avg(savers.map((r) => r.final))) fail("loans ruin players");

/* ---------- feature checks ---------- */
{
  const rng = rngFrom(7), s = L.newGame(rng);
  // two ships can be at sea at once
  s.money = 5000;
  L.apply(s, { type: "buyShip", ship: "clipper" }, rng);
  if (s.fleet.length !== 2 || s.money !== 3200) fail("buying a clipper costs 1,800 and adds a ship");
  L.apply(s, { type: "sail", to: "london" }, rng);
  L.apply(s, { type: "select", ship: "s1" }, rng);
  L.apply(s, { type: "sail", to: "kingston" }, rng);
  if (L.atSea(s).length !== 2) fail("both ships should be at sea");
  const firstArrive = L.nextArrival(s);
  let r = L.apply(s, { type: "wait" }, rng);
  while (s.pending) r = L.apply(s, { type: "pirates", choice: "pay" }, rng);
  if (s.day !== firstArrive) fail(`wait should stop at the first arrival (day ${s.day} vs ${firstArrive})`);
  if (L.atSea(s).length !== 1) fail("one ship should still be at sea after the first arrival");
  // loan interest accrues daily
  const b = L.newGame(rngFrom(3)); L.apply(b, { type: "borrow", amount: 500 }, rng);
  if (b.debt !== 550 || b.money !== 650 || b.loanDue !== b.day + 30) fail("borrowing 500 adds 500 coins and 550 debt, due in 30 days");
  L.apply(b, { type: "fish" }, rng);
  if (b.debt !== 550) fail("no extra cost before the due date");
  const nw = L.netWorth(b);
  L.apply(b, { type: "repay", amount: 9999 }, rng);
  if (b.debt !== 0 || Math.abs(L.netWorth(b) - nw) > 1) fail("repaying clears the debt without changing fortune");
  // a forgotten loan gets a late fee, and the bank collects on the next arrival
  const f = L.newGame(rngFrom(4)); L.apply(f, { type: "borrow", amount: 500 }, rng);
  for (let k = 0; k < 41 && !f.pending; k++) L.apply(f, { type: "fish" }, rng);
  if (!(f.debt > 550)) fail("a late loan gets a late fee");
  f.money = 5000; L.apply(f, { type: "sail", to: "london" }, rng);
  let fr = L.apply(f, { type: "wait" }, rng); while (f.pending) L.apply(f, { type: "pirates", choice: "pay" }, rng);
  if (f.debt !== 0) fail("the bank collects an overdue loan on arrival");
  // a contract pays when delivered
  const c = L.newGame(rngFrom(11)); c.money = 3000;
  const ct = c.contracts[0];
  L.apply(c, { type: "take", contract: ct.id }, rng);
  const sh = L.activeShip(c); sh.port = ct.to; sh.cargo[ct.good] = ct.qty;
  const before = c.money; L.apply(c, { type: "deliver", contract: ct.id }, rng);
  if (c.money !== before + ct.reward || sh.cargo[ct.good] !== 0) fail("delivering a contract pays the reward and removes the goods");
  // news changes prices
  const n = L.newGame(rngFrom(5));
  const p0 = L.buyPrice(n, "london", "tea");
  n.news.push({ port: "london", good: "tea", kind: "shortage", mult: L.CFG.shortage, from: 1, until: 20, story: 0 });
  if (!(L.buyPrice(n, "london", "tea") > p0 * 1.4)) fail("a shortage raises prices");
  // ledger records trade
  const lg = L.newGame(rngFrom(9));
  L.apply(lg, { type: "buy", good: "sugar", qty: 3 }, rng);
  if (!(L.ledgerSummary(lg).purchases < 0)) fail("ledger records purchases");
}
/* ---------- v1 save migration ---------- */
{
  const rng = rngFrom(2);
  const v1 = { v: 1, day: 37, money: 812, port: "london", cargo: { sugar: 0, coffee: 4, cocoa: 0, tea: 12, spices: 0, silk: 0, gems: 1 }, paid: { sugar: 0, coffee: 20, cocoa: 0, tea: 30, spices: 0, silk: 0, gems: 100 },
    up: { hold: 2, sails: 1, cannons: 0, hull: 1, charts: 1 }, shipValue: 1200 + 160 + 248 + 220 + 160, market: L.newGame(rng).market, pending: null, quiz: null, milestone: 2, won: false, visited: { lisbon: true, london: true }, stats: { voyages: 9, trades: 30, fish: 2, earned: 4000 } };
  const v1Worth = v1.money + (4 * Math.round(22 * 0.8) + 12 * Math.round(34 * 0.8) + 1 * Math.round(110 * 0.8)) + v1.shipValue;
  const s = L.migrate(clone(v1), rng);
  const sh = s.fleet[0];
  if (s.v !== 2 || s.money !== 812 || s.day !== 37 || sh.port !== "london" || sh.cargo.tea !== 12 || sh.up.hold !== 2 || !s.charts) fail("v1 save migrates money, day, port, cargo and upgrades");
  if (L.netWorth(s) !== v1Worth) fail(`v1 fortune preserved (${L.netWorth(s)} vs ${v1Worth})`);
  checkState(s, "migrated");
}

if (failures.length) { console.log("FAILED:\n  " + failures.join("\n  ")); process.exit(1); }
console.log("All Pirate Trader v2 sims passed (1,000 playthroughs + feature and migration checks)");
