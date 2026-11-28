#!/usr/bin/env node
"use strict";
const L = require("../js/logic.js");
const Edition = require("../js/edition.js");
const Shop = require("../js/shop.js");

let failed = 0;
function check(cond, msg) {
  if (!cond) {
    failed++;
    console.error("FAIL: " + msg);
  }
}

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

check(Edition.roundOver({ stats: { trips: 0 } }, { edition: "demo", demoTrips: 1 }) === false, "demo allows the first trip");
check(Edition.roundOver({ stats: { trips: 1 } }, { edition: "demo", demoTrips: 1 }) === true, "demo locks after one trip");
check(Edition.roundOver({ stats: { trips: 4 } }, { edition: "full", demoTrips: 1 }) === false, "full edition never locks");
check(Shop.ready({ checkoutUrl: "https://wolfpack.lemonsqueezy.com/checkout/buy/REPLACE_ME" }) === false, "placeholder checkout is off");
check(Shop.ready({ checkoutUrl: "javascript:alert(1)" }) === false, "javascript URLs are rejected");
check(Shop.ready({ checkoutUrl: "https://example.lemonsqueezy.com/checkout/buy/abc" }) === true, "https checkout is on");

const start = L.newGame(rngFrom(7));
check(start.city === "samarkand", "starts in Samarkand");
check(start.money === 150 && start.camels === 2, "starts with 150 coins and 2 camels");
check(L.tagFor("samarkand", "paper") === "cheap", "paper is cheap in Samarkand");
check(L.tagFor("merv", "paper") === "wanted", "paper is wanted in Merv");
check(L.sellPrice(start, "samarkand", "paper") < L.buyPrice(start, "samarkand", "paper"), "same-city sell is below buy");
check(L.sellPrice(start, "merv", "paper") > L.buyPrice(start, "samarkand", "paper"), "Merv pays more for paper than Samarkand charges");

for (let seed = 1; seed <= 40; seed++) {
  const s = L.newGame(rngFrom(seed));
  for (const city of L.CITIES) {
    for (const made of city.makes) {
      for (const other of L.CITIES) {
        if (other.wants.indexOf(made) === -1) continue;
        check(
          L.sellPrice(s, other.id, made) > L.buyPrice(s, city.id, made),
          "seed " + seed + ": " + other.id + " should pay more for " + made + " than " + city.id + " charges"
        );
      }
    }
  }
}

const round = L.newGame(rngFrom(3));
const before = round.money;
L.apply(round, { type: "buy", good: "paper", qty: 1 }, rngFrom(1));
L.apply(round, { type: "sell", good: "paper", qty: 1 }, rngFrom(1));
check(round.money < before, "buying and selling in one city loses coins");

const trip = L.newGame(rngFrom(11));
const buyQty = 4;
const spentBefore = trip.money;
L.apply(trip, { type: "buy", good: "paper", qty: buyQty }, rngFrom(2));
const spent = spentBefore - trip.money;
check(spent > 0 && trip.cargo.paper === buyQty, "bought 4 paper");
const preview = JSON.parse(JSON.stringify(trip));
const previewMoney = preview.money;
L.apply(preview, { type: "buy", good: "spices", qty: 3 }, function () { return 0; });
check(previewMoney - preview.money > 0, "a cloned buy quotes a real cost");
check(trip.cargo.spices === 0 && trip.money === spentBefore - spent, "quoting a buy does not touch the real caravan");

const days = L.tripDays("samarkand", "merv");
check(L.tripCost(trip, "merv") === days * (trip.camels * L.CFG.food + trip.guards * L.CFG.guardWage), "trip cost is food plus wages");
const traveled = L.apply(trip, { type: "travel", to: "merv" }, rngFrom(5));
check(traveled.events.some((e) => e.kind === "travelled" && e.to === "merv"), "travel event fires");
check(trip.stats.trips === 1, "one trip is recorded");
if (trip.pending) L.apply(trip, { type: "bandits", choice: "run" }, rngFrom(6));
check(trip.city === "merv", "arrives in Merv");
check(Edition.roundOver(trip, { edition: "demo", demoTrips: 1 }) === true, "that arrival ends the free round");

const broke = L.newGame(rngFrom(1));
broke.money = 0;
broke.cargo.silk = 4;
broke.pending = { type: "bandits", to: "merv", fee: 20 };
L.apply(broke, { type: "bandits", choice: "gift" }, rngFrom(1));
check(broke.cargo.silk < 4, "a gift with no coins does not dismiss bandits for free");
check(broke.money === 0, "broke gift does not create coins");

const rich = L.newGame(rngFrom(1));
rich.money = 100;
rich.cargo.silk = 4;
rich.pending = { type: "bandits", to: "merv", fee: 20 };
L.apply(rich, { type: "bandits", choice: "gift" }, rngFrom(1));
check(rich.cargo.silk === 4 && rich.money === 80, "paying the full toll keeps the cargo");

const expired = L.newGame(rngFrom(4));
expired.contracts.samarkand.due = 0;
L.repairContracts(expired, rngFrom(8));
check(expired.contracts.samarkand.due >= expired.day, "expired orders get replaced");

function checkState(s, tag) {
  check(s.money >= 0 && Number.isFinite(s.money), tag + " money");
  check(L.cargoCount(s) <= L.capacity(s), tag + " capacity");
  const acts = L.actions(s);
  check(acts.some((a) => a.type === "job" || a.type === "bandits"), tag + " has a way to continue");
  for (const g of L.GOODS) {
    check(L.sellPrice(s, s.city, g.id) < L.buyPrice(s, s.city, g.id), tag + " sell < buy " + g.id);
  }
}

for (let seed = 0; seed < 30; seed++) {
  const rng = rngFrom(2000 + seed);
  const s = L.newGame(rng);
  for (let step = 0; step < 80; step++) {
    const acts = L.actions(s);
    const a = acts[Math.floor(rng() * acts.length)];
    L.apply(s, a, rng);
    if (step % 20 === 0) checkState(s, "random " + seed + ":" + step);
  }
  checkState(s, "random " + seed + " end");
}

if (failed) {
  console.error(failed + " failed");
  process.exit(1);
}
console.log("PASS wolfpack silk road rules");
