/* ============================================================================
 * Pirate Trader v2 — pure game rules (no DOM).
 * ----------------------------------------------------------------------------
 * Used by ui.js in the browser (global `PirateLogic`) and by tests/sim.js in
 * Node (require). Every random roll takes an injected rng so sims are
 * deterministic. apply() mutates the state in place and returns events the
 * UI turns into animations/sounds.
 *
 * v2 adds a fleet that sails at the same time, a news board (shortages and
 * gluts), delivery contracts, a bank with daily interest, wages and port fees
 * by ship size, a ledger, and a memory of prices seen at each port.
 *
 * Economy:
 *   sources  selling cargo, contracts, treasure, pirate loot, fishing, quiz tips, loans
 *   sinks    supplies per sea-day, port fees, interest, upgrades, new ships, storms, tolls
 *   no arbitrage: sell < buy at the same port, and every unit bought (sold)
 *   pushes that port's price up (down).
 * ==========================================================================*/
(function (root) {
  "use strict";

  var GOODS = [
    { id: "sugar",  icon: "🍬", color: "#E8CFA0", base: 16,  name: { he: "סוכר", en: "Sugar" } },
    { id: "coffee", icon: "☕", color: "#8B5A3C", base: 22,  name: { he: "קפה", en: "Coffee" } },
    { id: "cocoa",  icon: "🍫", color: "#5C3A21", base: 28,  name: { he: "קקאו", en: "Cocoa" } },
    { id: "tea",    icon: "🍵", color: "#7FB069", base: 34,  name: { he: "תה", en: "Tea" } },
    { id: "spices", icon: "🌶️", color: "#D9481C", base: 44,  name: { he: "תבלינים", en: "Spices" } },
    { id: "silk",   icon: "🧵", color: "#C86FC9", base: 62,  name: { he: "משי", en: "Silk" } },
    { id: "gems",   icon: "💎", color: "#3FA7D6", base: 110, name: { he: "אבני חן", en: "Gems" } }
  ];

  // region "west" is open from the start; "east" needs Navigator Charts.
  var PORTS = [
    { id: "london",    code: "gb", lat: 51.5,  lon: -0.1,  region: "west", makes: [],                  wants: ["tea", "spices"], name: { he: "לונדון", en: "London" } },
    { id: "amsterdam", code: "nl", lat: 52.4,  lon: 4.9,   region: "west", makes: ["gems"],            wants: ["spices", "coffee"], name: { he: "אמסטרדם", en: "Amsterdam" } },
    { id: "lisbon",    code: "pt", lat: 38.7,  lon: -9.1,  region: "west", makes: ["sugar"],           wants: ["cocoa", "silk"], name: { he: "ליסבון", en: "Lisbon" } },
    { id: "alexandria",code: "eg", lat: 31.2,  lon: 29.9,  region: "west", makes: ["spices"],          wants: ["sugar", "silk"], name: { he: "אלכסנדריה", en: "Alexandria" } },
    { id: "kingston",  code: "jm", lat: 18.0,  lon: -76.8, region: "west", makes: ["sugar", "coffee"], wants: ["tea", "spices"], name: { he: "קינגסטון", en: "Kingston" } },
    { id: "rio",       code: "br", lat: -22.9, lon: -43.2, region: "west", makes: ["coffee", "cocoa"], wants: ["silk", "tea"], name: { he: "ריו דה ז'נרו", en: "Rio de Janeiro" } },
    { id: "capetown",  code: "za", lat: -33.9, lon: 18.4,  region: "west", makes: ["gems"],            wants: ["coffee", "tea"], name: { he: "קייפטאון", en: "Cape Town" } },
    { id: "mumbai",    code: "in", lat: 19.1,  lon: 72.9,  region: "east", makes: ["tea", "spices"],   wants: ["gems", "cocoa"], name: { he: "מומבאי", en: "Mumbai" } },
    { id: "jakarta",   code: "id", lat: -6.2,  lon: 106.8, region: "east", makes: ["spices", "coffee"],wants: ["silk", "sugar"], name: { he: "ג'קרטה", en: "Jakarta" } },
    { id: "guangzhou", code: "cn", lat: 23.1,  lon: 113.3, region: "east", makes: ["tea", "silk"],     wants: ["gems", "sugar"], name: { he: "גואנגג'ואו", en: "Guangzhou" } },
    { id: "nagasaki",  code: "jp", lat: 32.7,  lon: 129.9, region: "east", makes: ["silk"],            wants: ["sugar", "coffee"], name: { he: "נגסאקי", en: "Nagasaki" } },
    { id: "sydney",    code: "au", lat: -33.9, lon: 151.2, region: "east", makes: ["gems"],            wants: ["tea", "cocoa"], name: { he: "סידני", en: "Sydney" } }
  ];

  // Ship classes. wage = coins per sea-day for the crew; fee = harbour fee on every arrival.
  var SHIPS = {
    sloop:   { icon: "⛵", hold: 20,  speed: 1800, wage: 4,  fee: 2,  price: 0,    guns: 0, hull: 0, masts: 1, name: { he: "סלופ", en: "Sloop" },     desc: { he: "קטנה וזריזה. ספינת ההתחלה.", en: "Small and nimble. Your first ship." } },
    clipper: { icon: "🚤", hold: 30,  speed: 2800, wage: 6,  fee: 4,  price: 1800, guns: 0, hull: 0, masts: 3, name: { he: "קליפר", en: "Clipper" },   desc: { he: "הכי מהירה. קל לה לברוח משודדים.", en: "The fastest. Easy to outrun pirates." } },
    brig:    { icon: "⛴️", hold: 50,  speed: 1700, wage: 8,  fee: 6,  price: 2600, guns: 1, hull: 1, masts: 2, name: { he: "בריג", en: "Brig" },       desc: { he: "חזקה, עם תותחים ומחסן בינוני.", en: "Sturdy, with cannons and a mid-size hold." } },
    galleon: { icon: "🚢", hold: 100, speed: 1300, wage: 14, fee: 12, price: 7000, guns: 2, hull: 2, masts: 3, name: { he: "גליאון", en: "Galleon" }, desc: { he: "ענקית ואיטית. מחסן עצום.", en: "Huge and slow. An enormous hold." } }
  };
  var SHIP_TYPES = ["sloop", "clipper", "brig", "galleon"];
  var SHIP_NAMES = {
    he: ["הדולפין", "כוכב הים", "רוח צפונית", "הפנינה", "אלמוג", "השחף", "גל כחול", "מגדלור", "אוצר", "הצדף", "סערה", "חוף זהב"],
    en: ["Dolphin", "Sea Star", "North Wind", "Pearl", "Coral", "Gull", "Blue Wave", "Lighthouse", "Treasure", "Seashell", "Tempest", "Gold Coast"]
  };

  var UPGRADES = {
    hold:    { icon: "📦", max: 6, cost: function (l, t) { return Math.round(160 * Math.pow(1.55, l) * t.costK); } },
    sails:   { icon: "⛵", max: 4, cost: function (l, t) { return Math.round(220 * Math.pow(1.7, l) * t.costK); } },
    cannons: { icon: "💥", max: 5, cost: function (l, t) { return Math.round(140 * Math.pow(1.6, l) * t.costK); } },
    hull:    { icon: "🛡️", max: 4, cost: function (l, t) { return Math.round(160 * Math.pow(1.6, l) * t.costK); } }
  };
  var UPGRADE_IDS = ["hold", "sails", "cannons", "hull"];
  var COST_K = { sloop: 1, clipper: 1.2, brig: 1.4, galleon: 1.8 };
  SHIP_TYPES.forEach(function (k) { SHIPS[k].costK = COST_K[k]; });
  var CHARTS_COST = 1200;

  var MILESTONES = [
    { at: 500,   icon: "⚓", name: { he: "קברניט", en: "Captain" } },
    { at: 2000,  icon: "🧭", name: { he: "קברניט סוחר", en: "Merchant Captain" } },
    { at: 5000,  icon: "🎖️", name: { he: "אדמירל", en: "Admiral" } },
    { at: 10000, icon: "👑", name: { he: "קברניט אגדי", en: "Legendary Captain" }, win: true },
    { at: 25000, icon: "🏰", name: { he: "אימפריית מסחר", en: "Trade Empire" } },
    { at: 60000, icon: "🌍", name: { he: "צי עולמי", en: "World Fleet" } }
  ];

  var CFG = {
    startMoney: 150,
    startPort: "lisbon",
    sellRatio: 0.88,      // sell price = 88% of buy price, same port & moment
    impact: 0.02,         // each unit traded moves that port's price by 2%
    pressureMin: -0.5,
    pressureMax: 0.8,
    pressureDecay: 0.35,  // pressure fades 35% per day
    makesFactor: 0.66,
    wantsFactor: 1.42,
    driftMin: 0.8,
    driftMax: 1.25,
    seaFactor: 1.3,       // ships can't sail in straight lines
    speedPerSails: 450,
    fishMin: 6,
    fishMax: 12,
    quizReward: 15,
    newsChance: 0.14,     // chance per day that a new story breaks
    newsMax: 4,
    shortage: 1.6,        // price multiplier during a shortage
    glut: 0.6,            // price multiplier during a glut
    loanFee: 0.10,        // borrowing costs a fixed 10%: borrow 1,000, owe 1,100
    loanDays: 30,         // due date
    lateFee: 0.05,        // +5% for every 10 days late
    loanStep: 100,
    contractMax: 3,       // active contracts at once
    contractBonus: 1.3,   // contract pays 30% over the fair price at the destination
    ledgerMax: 400
  };

  // Estimated real seconds a child spends per action (for pacing sims).
  var TIME = { buy: 2, sell: 2, sail: 6, wait: 3, event: 4, fish: 3, upgrade: 4, quiz: 4, pirates: 3, portThink: 5, select: 1, buyShip: 6, borrow: 3, repay: 3, take: 4, deliver: 3 };

  var GOOD_BY_ID = {}; GOODS.forEach(function (g) { GOOD_BY_ID[g.id] = g; });
  var PORT_BY_ID = {}; PORTS.forEach(function (p) { PORT_BY_ID[p.id] = p; });

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function randInt(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }

  function distanceKm(a, b) {
    var R = 6371, toR = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /* ---------------- state ---------------- */
  function emptyGoods() { var o = {}; GOODS.forEach(function (g) { o[g.id] = 0; }); return o; }
  function makeShip(s, type, port, lang) {
    s.nextShip = (s.nextShip || 0) + 1;
    var i = (s.nextShip - 1) % SHIP_NAMES.he.length;
    return { id: "s" + s.nextShip, type: type, nameIndex: i, port: port, sea: null, cargo: emptyGoods(), paid: emptyGoods(), up: { hold: 0, sails: 0, cannons: 0, hull: 0 }, quiz: null, invested: SHIPS[type].price };
  }
  function newGame(rng) {
    var s = {
      v: 2, day: 1, money: CFG.startMoney, debt: 0, loanDue: 0, charts: false,
      fleet: [], active: null, nextShip: 0,
      market: {}, news: [], contracts: [], nextContract: 1, boardDay: 0,
      seen: {}, ledger: [],
      pending: null, milestone: 0, won: false, visited: {},
      stats: { voyages: 0, trades: 0, fish: 0, earned: 0, contracts: 0, interestPaid: 0 }
    };
    PORTS.forEach(function (p) {
      s.market[p.id] = {};
      GOODS.forEach(function (g) { s.market[p.id][g.id] = { d: 0.9 + rng() * 0.2, p: 0 }; });
    });
    var first = makeShip(s, "sloop", CFG.startPort);
    s.fleet.push(first); s.active = first.id;
    s.visited[CFG.startPort] = true;
    notePrices(s, CFG.startPort);
    refreshBoard(s, rng);
    return s;
  }

  // Carry a v1 save (one ship) into v2 without losing progress.
  function migrate(old, rng) {
    if (!old || old.v === 2) return old;
    if (old.v !== 1) return null;
    var s = newGame(rng);
    s.day = old.day || 1; s.money = old.money || 0; s.market = old.market || s.market;
    s.visited = old.visited || s.visited; s.milestone = Math.min(old.milestone || 0, 4); s.won = !!old.won;
    s.charts = !!(old.up && old.up.charts);
    var sh = s.fleet[0];
    sh.port = old.pending ? old.pending.to : old.port;
    GOODS.forEach(function (g) { sh.cargo[g.id] = (old.cargo && old.cargo[g.id]) || 0; sh.paid[g.id] = (old.paid && old.paid[g.id]) || 0; });
    if (old.up) { sh.up.hold = Math.min(6, old.up.hold || 0); sh.up.sails = Math.min(4, old.up.sails || 0); sh.up.cannons = old.up.cannons || 0; sh.up.hull = old.up.hull || 0; }
    // keep the fortune the same: what was spent on upgrades still counts
    sh.invested = Math.max(0, (old.shipValue || 0) - (s.charts ? CHARTS_COST : 0));
    s.chartsValue = s.charts ? CHARTS_COST : 0;
    s.stats = Object.assign(s.stats, old.stats || {});
    s.visited[sh.port] = true;
    notePrices(s, sh.port);
    return s;
  }

  function ship(s, id) { for (var i = 0; i < s.fleet.length; i++) if (s.fleet[i].id === (id || s.active)) return s.fleet[i]; return null; }
  function activeShip(s) { return ship(s, s.active) || s.fleet[0]; }
  function shipType(sh) { return SHIPS[sh.type]; }

  /* ---------------- prices ---------------- */
  function factor(port, goodId) {
    if (port.makes.indexOf(goodId) >= 0) return CFG.makesFactor;
    if (port.wants.indexOf(goodId) >= 0) return CFG.wantsFactor;
    return 1;
  }
  function tagFor(portId, goodId) {
    var port = PORT_BY_ID[portId];
    if (port.makes.indexOf(goodId) >= 0) return "cheap";
    if (port.wants.indexOf(goodId) >= 0) return "wanted";
    return "normal";
  }
  function newsFor(s, portId, goodId) {
    for (var i = 0; i < s.news.length; i++) if (s.news[i].port === portId && s.news[i].good === goodId) return s.news[i];
    return null;
  }
  function buyPrice(s, portId, goodId) {
    var port = PORT_BY_ID[portId], g = GOOD_BY_ID[goodId], m = s.market[portId][goodId];
    var n = newsFor(s, portId, goodId);
    return Math.max(1, Math.round(g.base * factor(port, goodId) * m.d * (1 + m.p) * (n ? n.mult : 1)));
  }
  function sellPrice(s, portId, goodId) {
    var b = buyPrice(s, portId, goodId);
    return Math.max(0, Math.min(b - 1, Math.floor(b * CFG.sellRatio)));
  }
  function notePrices(s, portId) {
    var o = s.seen[portId] = s.seen[portId] || {};
    GOODS.forEach(function (g) { o[g.id] = { b: buyPrice(s, portId, g.id), s: sellPrice(s, portId, g.id), d: s.day }; });
  }

  /* ---------------- ships ---------------- */
  function capacity(s, sh) { sh = sh || activeShip(s); return shipType(sh).hold + 10 * sh.up.hold; }
  function cargoCount(s, sh) { sh = sh || activeShip(s); var n = 0; for (var k in sh.cargo) n += sh.cargo[k]; return n; }
  function speed(s, sh) { sh = sh || activeShip(s); return shipType(sh).speed + CFG.speedPerSails * sh.up.sails; }
  function voyageDays(s, from, to, sh) {
    var km = distanceKm(PORT_BY_ID[from], PORT_BY_ID[to]) * CFG.seaFactor;
    return Math.max(1, Math.ceil(km / speed(s, sh)));
  }
  function dailySupplies(s, sh) { sh = sh || activeShip(s); return shipType(sh).wage + sh.up.hold; }
  function voyageCost(s, to, sh) { sh = sh || activeShip(s); return voyageDays(s, sh.port, to, sh) * dailySupplies(s, sh); }
  function docked(sh) { return !sh.sea; }
  function cargoSellValueHere(s, sh) {
    var v = 0; GOODS.forEach(function (g) { v += sh.cargo[g.id] * sellPrice(s, sh.port, g.id); }); return v;
  }
  function canAffordVoyage(s, to, sh) { sh = sh || activeShip(s); return s.money + cargoSellValueHere(s, sh) >= voyageCost(s, to, sh); }
  function payWithCargo(s, sh, owed) {
    var took = {};
    var order = GOODS.slice().sort(function (a, b) { return sellPrice(s, sh.port, a.id) - sellPrice(s, sh.port, b.id); });
    for (var i = 0; i < order.length && owed > 0; i++) {
      var g = order[i], price = Math.max(1, sellPrice(s, sh.port, g.id));
      while (owed > 0 && sh.cargo[g.id] > 0) { sh.cargo[g.id]--; owed -= price; took[g.id] = (took[g.id] || 0) + 1; }
      if (sh.cargo[g.id] === 0) sh.paid[g.id] = 0;
    }
    return Object.keys(took).length ? took : null;
  }
  function portOpen(s, portId) { return PORT_BY_ID[portId].region === "west" || s.charts; }
  function upgradeCost(s, id, sh) { sh = sh || activeShip(s); return UPGRADES[id].cost(sh.up[id], shipType(sh)); }
  function upgradeMaxed(s, id, sh) { sh = sh || activeShip(s); return sh.up[id] >= UPGRADES[id].max; }
  function stormLossFraction(s, sh) { sh = sh || activeShip(s); return Math.max(0, 0.3 * (1 - 0.22 * (sh.up.hull + shipType(sh).hull))); }
  function fleeChance(s, sh) { sh = sh || activeShip(s); return clamp(0.35 + 0.1 * sh.up.sails + (sh.type === "clipper" ? 0.2 : 0), 0, 0.92); }
  function fightChance(s, sh) { sh = sh || activeShip(s); return clamp(0.3 + 0.12 * (sh.up.cannons + shipType(sh).guns), 0, 0.92); }

  /* ---------------- value ---------------- */
  function cargoValue(s) {
    var v = 0;
    s.fleet.forEach(function (sh) { GOODS.forEach(function (g) { v += sh.cargo[g.id] * Math.round(g.base * 0.8); }); });
    return v;
  }
  function fleetValue(s) { var v = s.chartsValue || 0; s.fleet.forEach(function (sh) { v += sh.invested; }); return v; }
  // "Fortune" — what milestones are measured on. Ships and upgrades count at the price paid,
  // so investing never makes the progress bar drop; loans count against it.
  function netWorth(s) { return Math.round(s.money + cargoValue(s) + fleetValue(s) - s.debt); }
  function loanLimit(s) {
    var gross = s.money + cargoValue(s) + fleetValue(s);
    // how much more can be borrowed (before the fee): up to 60% of what the company owns, at least 500
    var room = Math.max(500, gross * 0.6) - s.debt / (1 + CFG.loanFee);
    return Math.max(0, Math.floor(room / CFG.loanStep) * CFG.loanStep);
  }

  /* ---------------- ledger ---------------- */
  function book(s, k, amount) {
    if (!amount) return;
    s.ledger.push({ d: s.day, k: k, a: Math.round(amount) });
    if (s.ledger.length > CFG.ledgerMax) s.ledger.splice(0, s.ledger.length - CFG.ledgerMax);
  }
  // Sum the ledger by category, for the last `days` days (or all of it).
  function ledgerSummary(s, days) {
    var from = days ? s.day - days + 1 : -Infinity, out = {};
    s.ledger.forEach(function (e) { if (e.d >= from) out[e.k] = (out[e.k] || 0) + e.a; });
    return out;
  }

  /* ---------------- news & contracts ---------------- */
  function spawnNews(s, rng) {
    if (s.news.length >= CFG.newsMax || rng() >= CFG.newsChance) return null;
    var open = PORTS.filter(function (p) { return portOpen(s, p.id); });
    var port = pick(rng, open), good = pick(rng, GOODS).id;
    if (newsFor(s, port.id, good)) return null;
    var kind = rng() < 0.6 ? "shortage" : "glut";
    var story = randInt(rng, 0, 2);
    var n = { port: port.id, good: good, kind: kind, story: story, mult: kind === "shortage" ? CFG.shortage : CFG.glut, from: s.day, until: s.day + randInt(rng, 8, 16) };
    s.news.push(n);
    return n;
  }
  function fairPrice(s, portId, goodId) { var g = GOOD_BY_ID[goodId]; return Math.round(g.base * factor(PORT_BY_ID[portId], goodId)); }
  // a port to measure from: the active ship's port, another docked ship's, or where the active ship is heading
  function refPort(s) {
    var a = activeShip(s); if (a.port) return a.port;
    var d = s.fleet.filter(function (x) { return x.port; })[0];
    return d ? d.port : a.sea.to;
  }
  function biggestHold(s) { var m = 0; s.fleet.forEach(function (sh) { m = Math.max(m, capacity(s, sh)); }); return m; }
  function refreshBoard(s, rng) {
    s.contracts = s.contracts.filter(function (c) { return c.status === "active"; });
    var open = PORTS.filter(function (p) { return portOpen(s, p.id); });
    var tries = 0;
    while (s.contracts.filter(function (c) { return c.status === "offer"; }).length < 3 && tries++ < 30) {
      var to = pick(rng, open), good = pick(rng, to.wants.length ? to.wants : GOODS.map(function (g) { return g.id; }));
      if (s.contracts.some(function (c) { return c.to === to.id && c.good === good; })) continue;
      var qty = Math.max(5, Math.round(randInt(rng, 25, 60) / 100 * biggestHold(s) / 5) * 5);
      var ref = refPort(s), days = ref === to.id ? 2 : voyageDays(s, ref, to.id, activeShip(s));
      var reward = Math.round(qty * fairPrice(s, to.id, good) * CFG.contractBonus / 5) * 5;
      s.contracts.push({ id: s.nextContract++, to: to.id, good: good, qty: qty, reward: reward, due: s.day + days * 2 + randInt(rng, 8, 14), status: "offer" });
    }
    s.boardDay = s.day;
  }

  /* ---------------- world tick ---------------- */
  function tickDay(s, rng, ev) {
    s.day++;
    PORTS.forEach(function (p) {
      GOODS.forEach(function (g) {
        var m = s.market[p.id][g.id];
        m.d = clamp(m.d + (1 - m.d) * 0.25 + (rng() - 0.5) * 0.16, CFG.driftMin, CFG.driftMax);
        m.p = m.p * (1 - CFG.pressureDecay);
        if (Math.abs(m.p) < 0.005) m.p = 0;
      });
    });
    // news comes and goes
    var ended = s.news.filter(function (n) { return n.until < s.day; });
    s.news = s.news.filter(function (n) { return n.until >= s.day; });
    var n = spawnNews(s, rng);
    if (n && ev) ev.push({ kind: "news", news: n });
    if (ended.length && ev) ended.forEach(function (x) { ev.push({ kind: "newsEnded", news: x }); });
    // a late loan grows by 5% every 10 days past the due date
    if (s.debt > 0 && s.day > s.loanDue && (s.day - s.loanDue) % 10 === 0) {
      var late = Math.ceil(s.debt * CFG.lateFee);
      s.debt += late; s.stats.interestPaid += late; book(s, "interest", -late);
      if (ev) ev.push({ kind: "lateFee", amount: late, debt: s.debt });
    }
    // contracts expire
    s.contracts.forEach(function (c) { if (c.status === "active" && c.due < s.day) { c.status = "expired"; if (ev) ev.push({ kind: "contractExpired", contract: c }); } });
    s.contracts = s.contracts.filter(function (c) { return c.status !== "expired" && !(c.status === "offer" && c.due < s.day); });
    if (s.day - s.boardDay >= 7) refreshBoard(s, rng);
  }

  /* ---------------- legal actions ---------------- */
  function maxBuy(s, goodId, sh) {
    sh = sh || activeShip(s);
    if (!docked(sh)) return 0;
    var room = capacity(s, sh) - cargoCount(s, sh), money = s.money, n = 0;
    var m = s.market[sh.port][goodId], saveP = m.p;
    while (n < room) {
      var price = buyPrice(s, sh.port, goodId);
      if (price > money) break;
      money -= price; n++;
      m.p = Math.min(CFG.pressureMax, m.p + CFG.impact);
    }
    m.p = saveP;
    return n;
  }
  function atSea(s) { return s.fleet.filter(function (sh) { return sh.sea; }); }
  function nextArrival(s) { var d = Infinity; atSea(s).forEach(function (sh) { d = Math.min(d, sh.sea.arrive); }); return d === Infinity ? null : d; }
  function deliverable(s, c, sh) { sh = sh || activeShip(s); return c.status === "active" && docked(sh) && sh.port === c.to && sh.cargo[c.good] >= c.qty; }

  function actions(s) {
    var list = [];
    if (s.pending && s.pending.type === "pirates") {
      ["flee", "fight", "pay"].forEach(function (c) { list.push({ type: "pirates", choice: c }); });
      return list;
    }
    var sh = activeShip(s);
    s.fleet.forEach(function (x) { if (x.id !== s.active) list.push({ type: "select", ship: x.id }); });
    if (atSea(s).length) list.push({ type: "wait" });
    if (docked(sh)) {
      GOODS.forEach(function (g) {
        var mb = maxBuy(s, g.id, sh);
        if (mb > 0) { list.push({ type: "buy", good: g.id, qty: 1 }); if (mb > 1) list.push({ type: "buy", good: g.id, qty: mb }); }
        var have = sh.cargo[g.id];
        if (have > 0) { list.push({ type: "sell", good: g.id, qty: 1 }); if (have > 1) list.push({ type: "sell", good: g.id, qty: have }); }
      });
      PORTS.forEach(function (p) { if (p.id !== sh.port && portOpen(s, p.id) && canAffordVoyage(s, p.id, sh)) list.push({ type: "sail", to: p.id }); });
      UPGRADE_IDS.forEach(function (id) { if (!upgradeMaxed(s, id, sh) && upgradeCost(s, id, sh) <= s.money) list.push({ type: "upgrade", which: id }); });
      if (!s.charts && s.money >= CHARTS_COST) list.push({ type: "upgrade", which: "charts" });
      SHIP_TYPES.forEach(function (t) { if (SHIPS[t].price && SHIPS[t].price <= s.money) list.push({ type: "buyShip", ship: t }); });
      if (sh.quiz && !sh.quiz.done) sh.quiz.options.forEach(function (c) { list.push({ type: "quiz", answer: c }); });
      s.contracts.forEach(function (c) {
        if (c.status === "offer" && s.contracts.filter(function (x) { return x.status === "active"; }).length < CFG.contractMax) list.push({ type: "take", contract: c.id });
        if (deliverable(s, c, sh)) list.push({ type: "deliver", contract: c.id });
      });
      list.push({ type: "fish" }); // always available while docked: no dead ends
    }
    if (loanLimit(s) >= CFG.loanStep) list.push({ type: "borrow", amount: CFG.loanStep });
    if (s.debt > 0 && s.money > 0) list.push({ type: "repay", amount: Math.min(s.money, Math.ceil(s.debt)) });
    return list;
  }

  /* ---------------- apply ---------------- */
  function apply(s, a, rng) {
    var ev = [];
    if (s.pending && a.type !== "pirates") return { state: s, events: [{ kind: "blocked" }] };
    var sh = activeShip(s);
    switch (a.type) {
      case "select": {
        if (ship(s, a.ship)) { s.active = a.ship; ev.push({ kind: "selected", ship: a.ship }); }
        break;
      }
      case "buy": {
        if (!docked(sh)) { ev.push({ kind: "cantBuy", reason: "sea" }); break; }
        var n = 0, spent = 0, m = s.market[sh.port][a.good];
        while (n < a.qty && cargoCount(s, sh) < capacity(s, sh)) {
          var price = buyPrice(s, sh.port, a.good);
          if (price > s.money) break;
          s.money -= price; spent += price; n++;
          sh.cargo[a.good]++;
          m.p = Math.min(CFG.pressureMax, m.p + CFG.impact);
        }
        if (n > 0) {
          var had = sh.cargo[a.good] - n;
          sh.paid[a.good] = Math.round((sh.paid[a.good] * had + spent) / (had + n));
          s.stats.trades++; book(s, "purchases", -spent);
          ev.push({ kind: "bought", good: a.good, qty: n, spent: spent });
        } else ev.push({ kind: "cantBuy", good: a.good, reason: cargoCount(s, sh) >= capacity(s, sh) ? "full" : "money" });
        notePrices(s, sh.port);
        break;
      }
      case "sell": {
        if (!docked(sh)) break;
        var k = 0, got = 0, mm = s.market[sh.port][a.good];
        while (k < a.qty && sh.cargo[a.good] > 0) {
          var sp = sellPrice(s, sh.port, a.good);
          s.money += sp; got += sp; k++;
          sh.cargo[a.good]--;
          mm.p = Math.max(CFG.pressureMin, mm.p - CFG.impact);
        }
        if (k > 0) {
          var profit = got - sh.paid[a.good] * k;
          if (sh.cargo[a.good] === 0) sh.paid[a.good] = 0;
          s.stats.trades++; s.stats.earned += got; book(s, "sales", got);
          ev.push({ kind: "sold", good: a.good, qty: k, got: got, profit: profit });
        }
        notePrices(s, sh.port);
        break;
      }
      case "fish": {
        if (!docked(sh)) break;
        var catchCoins = randInt(rng, CFG.fishMin, CFG.fishMax);
        s.money += catchCoins; s.stats.fish++; book(s, "fishing", catchCoins);
        ev.push({ kind: "fished", got: catchCoins });
        advance(s, 1, rng, ev);
        break;
      }
      case "upgrade": {
        if (a.which === "charts") {
          if (s.charts || s.money < CHARTS_COST) { ev.push({ kind: "cantUpgrade" }); break; }
          s.money -= CHARTS_COST; s.charts = true; s.chartsValue = CHARTS_COST; book(s, "upgrades", -CHARTS_COST);
          ev.push({ kind: "upgraded", which: "charts", level: 1, cost: CHARTS_COST });
          break;
        }
        var c = upgradeCost(s, a.which, sh);
        if (!docked(sh) || upgradeMaxed(s, a.which, sh) || c > s.money) { ev.push({ kind: "cantUpgrade" }); break; }
        s.money -= c; sh.invested += c; sh.up[a.which]++; book(s, "upgrades", -c);
        ev.push({ kind: "upgraded", which: a.which, level: sh.up[a.which], cost: c, ship: sh.id });
        break;
      }
      case "buyShip": {
        var T = SHIPS[a.ship];
        if (!T || !T.price || s.money < T.price) { ev.push({ kind: "cantBuyShip" }); break; }
        var home = docked(sh) ? sh.port : (s.fleet.filter(docked)[0] || sh).port;
        if (!home) { ev.push({ kind: "cantBuyShip" }); break; }
        s.money -= T.price; book(s, "ships", -T.price);
        var ns = makeShip(s, a.ship, home);
        s.fleet.push(ns); s.active = ns.id;
        ev.push({ kind: "newShip", ship: ns.id, type: a.ship, cost: T.price });
        break;
      }
      case "quiz": {
        var q = sh.quiz;
        if (!q || q.done) break;
        q.done = true;
        var right = a.answer === PORT_BY_ID[q.port].code;
        if (right) { s.money += CFG.quizReward; book(s, "quiz", CFG.quizReward); }
        ev.push({ kind: "quiz", right: right, reward: right ? CFG.quizReward : 0, answer: PORT_BY_ID[q.port].code });
        break;
      }
      case "sail": {
        if (!docked(sh) || a.to === sh.port || !portOpen(s, a.to)) { ev.push({ kind: "cantSail" }); break; }
        var days = voyageDays(s, sh.port, a.to, sh), cost = days * dailySupplies(s, sh);
        if (!canAffordVoyage(s, a.to, sh)) { ev.push({ kind: "cantSail", reason: "money" }); break; }
        var paidCoins = Math.min(s.money, cost);
        s.money -= paidCoins;
        var crewTook = payWithCargo(s, sh, cost - paidCoins);
        book(s, "supplies", -cost);
        s.stats.voyages++;
        sh.sea = { from: sh.port, to: a.to, depart: s.day, arrive: s.day + days };
        sh.quiz = null;
        ev.push({ kind: "sailed", ship: sh.id, from: sh.port, to: a.to, days: days, cost: cost, crewTook: crewTook, arrive: sh.sea.arrive });
        sh.port = null;
        break;
      }
      case "wait": {
        // fast-forward to the next arrival (or one day if nobody is at sea)
        var target = nextArrival(s);
        advance(s, target ? Math.max(0, target - s.day) : 1, rng, ev);
        break;
      }
      case "pirates": {
        var pend = s.pending;
        if (!pend) break;
        s.pending = null;
        var ps = ship(s, pend.ship);
        if (a.choice === "flee") {
          if (rng() < fleeChance(s, ps)) ev.push({ kind: "fled", ship: ps.id });
          else { var t1 = Math.min(s.money, pend.toll); s.money -= t1; book(s, "tolls", -t1); ev.push({ kind: "caught", lost: t1, ship: ps.id }); }
        } else if (a.choice === "fight") {
          if (rng() < fightChance(s, ps)) { s.money += pend.loot; book(s, "treasure", pend.loot); ev.push({ kind: "fightWon", got: pend.loot, ship: ps.id }); }
          else { var t2 = Math.min(s.money, Math.round(pend.toll * 1.5)); s.money -= t2; book(s, "tolls", -t2); ev.push({ kind: "fightLost", lost: t2, ship: ps.id }); }
        } else { var t3 = Math.min(s.money, pend.toll); s.money -= t3; book(s, "tolls", -t3); ev.push({ kind: "paid", lost: t3, ship: ps.id }); }
        arrive(s, ps, rng, ev);
        processArrivals(s, rng, ev);
        break;
      }
      case "borrow": {
        var amt = Math.min(Math.floor(a.amount / CFG.loanStep) * CFG.loanStep, loanLimit(s));
        if (amt <= 0) { ev.push({ kind: "cantBorrow" }); break; }
        var fee = Math.round(amt * CFG.loanFee);
        if (s.debt <= 0) s.loanDue = s.day + CFG.loanDays;
        s.debt += amt + fee; s.money += amt; s.stats.interestPaid += fee;
        book(s, "loan", amt); book(s, "interest", -fee);
        ev.push({ kind: "borrowed", amount: amt, fee: fee, due: s.loanDue });
        break;
      }
      case "repay": {
        var r = Math.min(s.money, Math.ceil(s.debt), Math.max(0, Math.round(a.amount)));
        if (r <= 0) break;
        s.money -= r; s.debt = Math.max(0, s.debt - r); if (s.debt < 0.5) { s.debt = 0; s.loanDue = 0; } book(s, "repay", -r);
        ev.push({ kind: "repaid", amount: r, left: Math.ceil(s.debt) });
        break;
      }
      case "take": {
        var ct = s.contracts.filter(function (x) { return x.id === a.contract; })[0];
        if (!ct || ct.status !== "offer" || s.contracts.filter(function (x) { return x.status === "active"; }).length >= CFG.contractMax) break;
        ct.status = "active";
        ev.push({ kind: "took", contract: ct });
        break;
      }
      case "deliver": {
        var cd = s.contracts.filter(function (x) { return x.id === a.contract; })[0];
        if (!cd || !deliverable(s, cd, sh)) { ev.push({ kind: "cantDeliver" }); break; }
        sh.cargo[cd.good] -= cd.qty; if (sh.cargo[cd.good] === 0) sh.paid[cd.good] = 0;
        s.money += cd.reward; s.stats.contracts++; s.stats.earned += cd.reward; book(s, "contracts", cd.reward);
        s.contracts = s.contracts.filter(function (x) { return x !== cd; });
        ev.push({ kind: "delivered", contract: cd });
        break;
      }
    }
    checkMilestones(s, ev);
    return { state: s, events: ev };
  }

  // Move the world forward `days` days, landing ships whose voyage ends.
  function advance(s, days, rng, ev) {
    for (var d = 0; d < days; d++) {
      tickDay(s, rng, ev);
      processArrivals(s, rng, ev);
      if (s.pending) return;
    }
    if (days === 0) processArrivals(s, rng, ev);
  }
  function processArrivals(s, rng, ev) {
    var due = atSea(s).filter(function (sh) { return sh.sea.arrive <= s.day; }).sort(function (a, b) { return a.sea.arrive - b.sea.arrive; });
    for (var i = 0; i < due.length && !s.pending; i++) {
      var sh = due[i];
      rollVoyageEvent(s, sh, rng, ev);
      if (!s.pending) arrive(s, sh, rng, ev);
    }
  }

  function rollVoyageEvent(s, sh, rng, ev) {
    var days = sh.sea.arrive - sh.sea.depart;
    var chance = Math.min(0.55, 0.18 + 0.04 * days);
    if (rng() >= chance) return;
    var r = rng() * 100;
    if (r < 30) {
      var best = null;
      GOODS.forEach(function (g) { if (sh.cargo[g.id] > 0 && (!best || sh.cargo[g.id] > sh.cargo[best])) best = g.id; });
      if (!best) { ev.push({ kind: "storm", ship: sh.id, good: null, lost: 0 }); return; }
      var lost = Math.max(1, Math.floor(sh.cargo[best] * stormLossFraction(s, sh)));
      if (sh.up.hull + shipType(sh).hull >= 4) lost = 0;
      sh.cargo[best] -= lost;
      if (sh.cargo[best] === 0) sh.paid[best] = 0;
      ev.push({ kind: "storm", ship: sh.id, good: best, lost: lost });
    } else if (r < 58) {
      var worth = netWorth(s);
      var toll = clamp(Math.round(s.money * 0.12), 5, 400);
      var loot = clamp(Math.round(40 + worth * 0.05), 40, 500);
      s.pending = { type: "pirates", ship: sh.id, to: sh.sea.to, toll: toll, loot: loot };
      ev.push({ kind: "pirates", ship: sh.id, toll: toll, loot: loot, flee: fleeChance(s, sh), fight: fightChance(s, sh) });
    } else if (r < 76) {
      var gold = randInt(rng, 20, 50) + 8 * days;
      s.money += gold; book(s, "treasure", gold);
      ev.push({ kind: "treasure", ship: sh.id, got: gold });
    } else if (r < 90) {
      ev.push({ kind: "dolphins", ship: sh.id, port: sh.sea.to });
    } else {
      var refund = dailySupplies(s, sh);
      s.money += refund; book(s, "supplies", refund);
      ev.push({ kind: "tailwind", ship: sh.id, got: refund });
    }
  }

  function arrive(s, sh, rng, ev) {
    var to = sh.sea.to;
    sh.port = to; sh.sea = null;
    var fee = shipType(sh).fee;
    var fp = Math.min(s.money, fee); s.money -= fp; book(s, "fees", -fp);
    // an overdue loan is collected by the bank from the coins on hand
    if (s.debt > 0 && s.day > s.loanDue && s.money > 0) {
      var col = Math.min(s.money, Math.ceil(s.debt));
      s.money -= col; s.debt -= col; if (s.debt < 0.5) { s.debt = 0; s.loanDue = 0; } book(s, "repay", -col);
      ev.push({ kind: "collected", amount: col, left: Math.ceil(s.debt) });
    }
    var first = !s.visited[to];
    s.visited[to] = true;
    notePrices(s, to);
    var code = PORT_BY_ID[to].code;
    var others = PORTS.filter(function (p) { return p.code !== code; }).map(function (p) { return p.code; });
    var opts = [code];
    while (opts.length < 3) { var c = others[Math.floor(rng() * others.length)]; if (opts.indexOf(c) < 0) opts.push(c); }
    for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
    sh.quiz = { port: to, options: opts, done: false };
    var ready = s.contracts.filter(function (c) { return deliverable(s, c, sh); }).map(function (c) { return c.id; });
    ev.push({ kind: "arrived", ship: sh.id, port: to, first: first, fee: fp, contracts: ready });
  }

  function checkMilestones(s, ev) {
    var w = netWorth(s);
    while (s.milestone < MILESTONES.length && w >= MILESTONES[s.milestone].at) {
      var m = MILESTONES[s.milestone];
      s.milestone++;
      if (m.win) s.won = true;
      ev.push({ kind: "milestone", index: s.milestone - 1, at: m.at, final: !!m.win });
    }
  }

  var api = {
    GOODS: GOODS, PORTS: PORTS, SHIPS: SHIPS, SHIP_TYPES: SHIP_TYPES, SHIP_NAMES: SHIP_NAMES, UPGRADES: UPGRADES, UPGRADE_IDS: UPGRADE_IDS,
    MILESTONES: MILESTONES, CFG: CFG, TIME: TIME, CHARTS_COST: CHARTS_COST, GOOD_BY_ID: GOOD_BY_ID, PORT_BY_ID: PORT_BY_ID,
    newGame: newGame, migrate: migrate, actions: actions, apply: apply, netWorth: netWorth,
    ship: ship, activeShip: activeShip, atSea: atSea, nextArrival: nextArrival, docked: docked,
    buyPrice: buyPrice, sellPrice: sellPrice, tagFor: tagFor, newsFor: newsFor, maxBuy: maxBuy, fairPrice: fairPrice,
    capacity: capacity, cargoCount: cargoCount, voyageDays: voyageDays, voyageCost: voyageCost, speed: speed,
    dailySupplies: dailySupplies, portOpen: portOpen, upgradeCost: upgradeCost, upgradeMaxed: upgradeMaxed, canAffordVoyage: canAffordVoyage,
    fleeChance: fleeChance, fightChance: fightChance, stormLossFraction: stormLossFraction, deliverable: deliverable,
    distanceKm: distanceKm, cargoValue: cargoValue, fleetValue: fleetValue, loanLimit: loanLimit, ledgerSummary: ledgerSummary
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PirateLogic = api;
})(this);
