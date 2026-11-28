/* Wolfpack Silk Road — English UI. Rules live in logic.js. */
(function () {
  "use strict";
  var L = window.CaravanLogic;
  var Edition = window.WolfpackEdition;
  var Shop = window.WolfpackShop;
  var Audio = window.WolfpackAudio;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var CITY = {
    xian: { icon: "🏯", fact: "Xi'an was the eastern start of the Silk Road. Traders packed silk and porcelain here for the long walk west." },
    kashgar: { icon: "🏔️", fact: "Kashgar sits near high mountains and wide deserts. Horses from the grasslands were a big trade here." },
    samarkand: { icon: "🕌", fact: "Samarkand was famous for paper. Traders also came looking for spices and glass." },
    merv: { icon: "🏕️", fact: "Merv was an oasis city in the desert, in the land now called Turkmenistan. Travelers stopped for water, horses, and news." },
    delhi: { icon: "🌶️", fact: "Delhi was a gateway to India's spices. Traders from the west brought horses." },
    isfahan: { icon: "🧶", fact: "Isfahan was known for carpets with careful patterns. Silk and porcelain from the east sold well here." },
    baghdad: { icon: "📚", fact: "Baghdad grew between two rivers. It was a city of books, dates, and busy markets." },
    damascus: { icon: "🔮", fact: "Damascus was famous for glass. Paper and silk passed through its markets." },
    istanbul: { icon: "🌉", fact: "Istanbul stands where Europe meets Asia. In Silk Road times many people called it Constantinople." },
    cairo: { icon: "🌴", fact: "Cairo grew beside the Nile River. Dates were easy to carry, and the city wanted spices and porcelain." },
    venice: { icon: "🚤", fact: "Venice is a city of canals and glass workshops. Ships here waited for silk, spices, and carpets." }
  };
  var COUNTRY = {
    cn: "China", uz: "Uzbekistan", tm: "Turkmenistan", in: "India", ir: "Iran",
    iq: "Iraq", sy: "Syria", tr: "Turkey", eg: "Egypt", it: "Italy"
  };

  function product() {
    return window.WOLFPACK_PRODUCT || { edition: "demo", demoTrips: 1, priceDisplay: "$5", checkoutUrl: "", providerLabel: "Lemon Squeezy" };
  }
  function roundOver() { return Edition.roundOver(state, product()); }
  function en(obj) { return obj && obj.en ? obj.en : String(obj || ""); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function coins(n) { return n.toLocaleString("en-US"); }
  function money(n) { return "🪙 " + coins(n); }
  function flag(code) {
    var c = String(code || "").toUpperCase();
    if (!/^[A-Z]{2}$/.test(c)) return "🏳️";
    return String.fromCodePoint(c.charCodeAt(0) + 127397, c.charCodeAt(1) + 127397);
  }
  function $(id) { return document.getElementById(id); }
  function goodName(id) { return en(L.GOOD_BY_ID[id].name); }
  function cityName(id) { return en(L.CITY_BY_ID[id].name); }
  function countryName(code) { return COUNTRY[code] || code; }

  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rng = rngFrom((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  var saveKey = "wolfpack-silk-road-" + (product().edition === "full" ? "full" : "demo");
  function load(key) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function saveRaw(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  var storageOK = true;
  try { localStorage.setItem("wolfpack-silk-probe", "1"); localStorage.removeItem("wolfpack-silk-probe"); }
  catch (e) { storageOK = false; }

  var state = load(saveKey);
  var fresh = !state || state.v !== 1 || !state.cargo || !state.contracts;
  if (fresh) state = L.newGame(rng);
  else L.repairContracts(state, rng);
  var qtyMode = load("wolfpack-silk-qty");
  if (qtyMode !== 1 && qtyMode !== 5 && qtyMode !== "max") qtyMode = 1;
  var selectedDest = null;
  var sellStreak = 0;
  var busy = false;
  var shownMoney = state.money;
  var lastPrices = {};
  var tripNote = null;
  var eventDone = null;
  var modalOpen = false;
  var lastFocus = null;

  function persist() { if (!saveRaw(saveKey, state)) storageOK = false; }

  function quote(type, goodId, qty) {
    var copy = JSON.parse(JSON.stringify(state));
    var before = copy.money;
    var had = copy.cargo[goodId];
    L.apply(copy, { type: type, good: goodId, qty: qty }, function () { return 0; });
    var moved = Math.abs(copy.cargo[goodId] - had);
    return { qty: moved, cost: type === "buy" ? before - copy.money : copy.money - before };
  }
  function qtyFor(kind, goodId) {
    if (qtyMode === "max") return kind === "buy" ? Math.max(1, L.maxBuy(state, goodId)) : Math.max(1, state.cargo[goodId]);
    return qtyMode;
  }

  function coachText() {
    if (roundOver() && tripNote && tripNote.to === state.city) {
      return "Free round complete. This trip cost " + money(tripNote.cost) + ". Sell, then subtract that cost from the extra coins you got. The next road is in the full game.";
    }
    if (roundOver()) {
      return "Free round complete. Sell what you are carrying and compare it with the price you paid. The next road is in the full game.";
    }
    if (tripNote && tripNote.to === state.city) {
      return "This trip cost " + money(tripNote.cost) + " for food and wages. A higher sell price is not the whole profit. Subtract the trip too.";
    }
    var held = L.GOODS.filter(function (g) { return state.cargo[g.id] > 0; });
    var nbs = L.neighbours(state.city);
    for (var i = 0; i < held.length; i++) {
      for (var j = 0; j < nbs.length; j++) {
        var nb = L.CITY_BY_ID[nbs[j]];
        if (nb.wants.indexOf(held[i].id) >= 0 && L.hasPermit(state, state.city, nb.id)) {
          return "You are holding " + goodName(held[i].id) + ". " + cityName(nb.id) + " wants it, so the price there is higher.";
        }
      }
    }
    for (var h = 0; h < held.length; h++) {
      var sp = L.sellPrice(state, state.city, held[h].id);
      if (state.paid[held[h].id] > 0 && sp > state.paid[held[h].id]) {
        return "You can sell " + goodName(held[h].id) + " here for more coins than you paid.";
      }
    }
    var here = L.CITY_BY_ID[state.city];
    if (here.makes.length && state.cargo[here.makes[0]] === 0) {
      var made = here.makes[0];
      var dest = null;
      nbs.forEach(function (id) {
        if (!dest && L.CITY_BY_ID[id].wants.indexOf(made) >= 0 && L.hasPermit(state, state.city, id)) dest = id;
      });
      if (dest) return goodName(made) + " is cheap here because the city makes it. " + cityName(dest) + " wants it.";
    }
    return "Green means cheap. Red means wanted. Buy green, travel, and sell where the tag is red.";
  }

  function renderHud() {
    var w = $("wallet");
    if (shownMoney !== state.money) countUp(w, shownMoney, state.money);
    else w.textContent = money(state.money);
    w.setAttribute("aria-label", coins(state.money) + " coins");
    shownMoney = state.money;
    var sound = $("btn-sound");
    sound.textContent = Audio.isMuted() ? "🔇" : "🔊";
    sound.setAttribute("aria-label", Audio.isMuted() ? "Sound is off. Turn sound on." : "Sound is on. Turn sound off.");
    var badge = $("edition-badge");
    if (badge) badge.hidden = product().edition === "full";
    document.title = roundOver() && product().edition !== "full"
      ? "Free round · Wolfpack Silk Road"
      : "Wolfpack Silk Road";
  }
  function countUp(el, from, to) {
    if (reduced || from === to) { el.textContent = money(to); return; }
    var start = performance.now();
    function frame(now) {
      var k = Math.min(1, (now - start) / 450);
      var v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      el.textContent = money(v);
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function render() {
    renderHud();
    $("coach").textContent = coachText();
    var banner = $("banner");
    if (roundOver()) {
      banner.hidden = false;
      banner.innerHTML = "You finished the free round (one trip). Sell your goods if you want to check the profit. " +
        "<button type='button' class='linkish' id='banner-buy'>Full game " + esc(product().priceDisplay) + "</button>";
    } else banner.hidden = true;
    if (!$("view-map").hidden) { renderMap(); renderDests(); }
    else renderCity();
    renderDock();
  }

  function renderCity() {
    var c = L.CITY_BY_ID[state.city];
    var info = CITY[c.id] || { icon: "🏙️", fact: "" };
    $("scene-icon").textContent = info.icon;
    var camels = "";
    var show = Math.min(state.camels, 6);
    for (var i = 0; i < show; i++) camels += "<span>🐫</span>";
    if (state.guards) camels += "<span>🛡️</span>";
    $("scene-camels").innerHTML = camels;
    $("city-flag").textContent = flag(c.code);
    $("city-name").textContent = cityName(c.id);
    var makes = c.makes.length
      ? "Makes " + c.makes.map(function (id) { return L.GOOD_BY_ID[id].icon + " " + goodName(id); }).join(" and ")
      : "No specialty good here";
    var wants = "Wants " + c.wants.map(function (id) { return L.GOOD_BY_ID[id].icon + " " + goodName(id); }).join(", ");
    $("city-sub").textContent = countryName(c.code) + ". " + makes + ". " + wants + ".";
    $("day-chip").textContent = "Day " + state.day;
    var load = $("load-chip");
    load.textContent = "Camels " + state.camels + " · Cargo " + L.cargoCount(state) + "/" + L.capacity(state);
    load.classList.toggle("full", L.cargoCount(state) >= L.capacity(state));
    $("team-chip").textContent = "Guards " + state.guards;
    $("stamp-chip").textContent = "Cities " + Object.keys(state.visited).length + "/" + L.CITIES.length;

    var M = L.MILESTONES, worth = L.netWorth(state);
    var rank = state.milestone > 0 ? M[state.milestone - 1] : null;
    $("rank-label").textContent = (rank ? rank.icon + " " + en(rank.name) : "New trader") + " · Fortune " + money(worth);
    var pct = 1;
    if (state.milestone < M.length) {
      var next = M[state.milestone];
      var prev = state.milestone > 0 ? M[state.milestone - 1].at : 0;
      $("goal-label").textContent = "Next: " + next.icon + " " + en(next.name) + " at " + coins(next.at);
      pct = Math.max(0, Math.min(1, (worth - prev) / (next.at - prev)));
    } else $("goal-label").textContent = "Every rank reached";
    $("goal-fill").style.width = (pct * 100).toFixed(1) + "%";
    $("goal-bar").setAttribute("aria-valuenow", String(Math.round(pct * 100)));
    $("goal-bar").setAttribute("aria-label", "Fortune toward the next rank, " + Math.round(pct * 100) + " percent");
    $("ranks").hidden = true;
    renderOrder();
    renderMarket();
    renderJournal(info);
  }

  function renderOrder() {
    var box = $("order");
    var k = state.contracts[state.city];
    var html = "<h2>Order from a local merchant</h2>";
    if (!k) html += "<p class='meta'>No order right now.</p>";
    else if (state.day < k.from) html += "<p class='meta'>A new order will be posted on day " + k.from + ".</p>";
    else if (state.day > k.due) html += "<p class='meta'>That order closed. Travel or take a bazaar job and a new one will appear.</p>";
    else {
      var have = state.cargo[k.good];
      var ready = L.canDeliver(state);
      html += "<div class='want'><span class='big' aria-hidden='true'>" + L.GOOD_BY_ID[k.good].icon + "</span><span>" +
        esc(k.qty + " " + goodName(k.good)) + "</span></div>";
      html += "<p class='meta'>Pays " + money(k.reward) + " · by day " + k.due + " · you have " + have + " of " + k.qty +
        (ready ? " · ready to deliver" : "") + "</p>";
      html += "<button type='button' class='btn btn-good' id='btn-deliver'" + (ready ? "" : " disabled") + ">Deliver for " + money(k.reward) + "</button>";
    }
    html += "<p class='meta'>A contract pays more than the street price if you arrive in time. Other cities' orders show on the map.</p>";
    box.innerHTML = html;
  }

  function renderMarket() {
    $("market-title").textContent = "Bazaar";
    document.querySelectorAll("#qty-group button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(String(qtyMode) === b.getAttribute("data-qty")));
    });
    var orderGood = L.contractOpen(state, state.city) ? state.contracts[state.city].good : null;
    var html = "";
    L.GOODS.forEach(function (g) {
      var bp = L.buyPrice(state, state.city, g.id);
      var sp = L.sellPrice(state, state.city, g.id);
      var tag = L.tagFor(state.city, g.id);
      var have = state.cargo[g.id];
      var paid = state.paid[g.id];
      var qBuy = quote("buy", g.id, qtyFor("buy", g.id));
      var qSell = have > 0 ? quote("sell", g.id, Math.min(have, qtyFor("sell", g.id))) : { qty: 0, cost: 0 };
      var sellCls = "";
      var cmp = "";
      if (have > 0 && paid > 0) {
        var unit = qSell.qty ? Math.round(qSell.cost / qSell.qty) : sp;
        if (unit > paid) { sellCls = " profit"; cmp = "<span class='profit'>Profit about " + coins(unit - paid) + " each, before the trip</span>"; }
        else if (unit < paid) { sellCls = " loss"; cmp = "<span class='loss'>Less than you paid (" + coins(paid) + ")</span>"; }
        else cmp = "<span>Same as you paid</span>";
      } else if (have > 0) cmp = "<span>A gift · sell " + money(sp) + "</span>";
      var buyLabel = qBuy.qty > 1 ? "Buy " + qBuy.qty + " · " + money(qBuy.cost) : "Buy " + money(bp);
      var sellLabel = qSell.qty > 1 ? "Sell " + qSell.qty + " · " + money(qSell.cost) : "Sell " + money(sp);
      html += "<article class='good' data-good='" + g.id + "'>" +
        "<div class='good-icon' aria-hidden='true'>" + g.icon + "</div>" +
        "<div class='good-name'>" + esc(en(g.name)) + "</div>" +
        "<div class='good-meta'>" +
          (tag === "cheap" ? "<span class='tag tag-cheap'>Cheap</span>" : "") +
          (tag === "wanted" ? "<span class='tag tag-wanted'>Wanted</span>" : "") +
          (orderGood === g.id ? "<span class='tag tag-order'>Order</span>" : "") +
          (have > 0 ? "<span>You have " + have + "</span>" : "") +
          cmp +
        "</div>" +
        "<div class='trades'>" +
          "<button type='button' class='trade sell" + sellCls + "' data-sell='" + g.id + "'" + (have > 0 && qSell.qty > 0 ? "" : " disabled") +
            " aria-label='Sell " + esc(en(g.name)) + " for " + qSell.cost + " coins'>" + sellLabel + "</button>" +
          "<button type='button' class='trade buy' data-buy='" + g.id + "'" + (roundOver() || qBuy.qty < 1 ? " disabled" : "") +
            " aria-label='Buy " + esc(en(g.name)) + " for " + qBuy.cost + " coins'>" + buyLabel + "</button>" +
        "</div></article>";
    });
    var list = $("goods");
    list.innerHTML = html;
    L.GOODS.forEach(function (g) {
      var key = state.city + ":" + g.id;
      var bp = L.buyPrice(state, state.city, g.id);
      var btn = list.querySelector("[data-buy='" + g.id + "']");
      if (btn && lastPrices[key] != null && lastPrices[key] !== bp) btn.classList.add("pop");
      lastPrices[key] = bp;
    });
  }

  function renderJournal(info) {
    var html = "<h2>Travel journal</h2>";
    if (info && info.fact) html += "<p class='fact'>" + esc(info.fact) + "</p>";
    html += "<p class='meta'>Fortune counts your coins, a simple value for your goods, and what you paid for camels, guards, and permits.</p>";
    html += "<p class='meta'>City stamps</p><div class='stamps'>";
    L.CITIES.forEach(function (c) {
      var got = !!state.visited[c.id];
      html += "<span class='stamp" + (got ? " got" : "") + "' title='" + esc(cityName(c.id)) + "' aria-label='" +
        esc(cityName(c.id) + (got ? ", visited" : ", not yet")) + "'>" + flag(c.code) + "</span>";
    });
    html += "</div><p class='meta'><a href='guide.html'>Parent and teacher guide</a></p>";
    $("journal").innerHTML = html;
  }

  function renderDock() {
    $("btn-job").textContent = roundOver() ? "Work · full game" : "🧺 Work";
    $("btn-team").textContent = "🐪 Caravan";
    $("btn-map").textContent = roundOver() ? "🗺️ Map" : "🗺️ Travel";
  }

  function renderMap() {
    var W = 1000, H = 520;
    var POS = {
      venice: { x: 90, y: 210 }, istanbul: { x: 210, y: 170 }, cairo: { x: 190, y: 370 },
      damascus: { x: 300, y: 260 }, baghdad: { x: 410, y: 210 }, isfahan: { x: 530, y: 250 },
      merv: { x: 610, y: 160 }, samarkand: { x: 700, y: 120 }, delhi: { x: 690, y: 360 },
      kashgar: { x: 820, y: 190 }, xian: { x: 900, y: 250 }
    };
    var labelBelow = { cairo: 1, damascus: 1, isfahan: 1, delhi: 1, xian: 1 };
    var here = state.city;
    var nb = L.neighbours(here);
    var svg = "<svg class='map-svg' viewBox='0 0 " + W + " " + H + "' role='img' aria-label='Silk Road map. You are in " + esc(cityName(here)) + ".'>" +
      "<text x='24' y='36' font-size='22'>West</text><text x='900' y='36' font-size='22'>East</text>";
    L.ROADS.forEach(function (r) {
      var a = POS[r[0]], b = POS[r[1]];
      var open = L.hasPermit(state, r[0], r[1]);
      var touches = r[0] === here || r[1] === here;
      var sel = selectedDest && touches && (r[0] === selectedDest || r[1] === selectedDest);
      var cls = "m-road" + (open ? "" : " locked") + (touches && open ? " next" : "") + (sel ? " sel" : "");
      svg += "<line class='" + cls + "' x1='" + a.x + "' y1='" + a.y + "' x2='" + b.x + "' y2='" + b.y + "'/>";
    });
    L.CITIES.forEach(function (c) {
      var p = POS[c.id];
      var cls = "m-city" + (c.id === here ? " here" : "") + (nb.indexOf(c.id) >= 0 ? " nb" : "") + (c.id === selectedDest ? " sel" : "");
      var rad = c.id === here || nb.indexOf(c.id) >= 0 ? 16 : 11;
      if (c.id === here) svg += "<circle class='pulse' cx='" + p.x + "' cy='" + p.y + "' r='26'/>";
      svg += "<circle class='" + cls + "' cx='" + p.x + "' cy='" + p.y + "' r='" + rad + "'/>";
      var y = labelBelow[c.id] ? p.y + 44 : p.y - 36;
      svg += "<text text-anchor='middle' x='" + p.x + "' y='" + y + "' font-size='22'>" + esc(cityName(c.id)) + "</text>";
      if (L.contractOpen(state, c.id)) svg += "<text x='" + (p.x + 16) + "' y='" + (p.y + 6) + "' font-size='20'>📜</text>";
    });
    $("map").innerHTML = svg + "</svg>";
    $("map-hint").textContent = roundOver()
      ? "You can look at the whole road. The next trip is in the full game."
      : "You can travel only to a neighbor. A dashed road needs a permit. A scroll means that city has an order.";
  }

  function renderDests() {
    var here = state.city;
    var html = "";
    L.neighbours(here).forEach(function (id) {
      var c = L.CITY_BY_ID[id];
      var open = L.hasPermit(state, here, id);
      var days = L.tripDays(here, id);
      var cost = L.tripCost(state, id);
      var match = open && c.wants.some(function (g) { return state.cargo[g] > 0; });
      var order = L.contractOpen(state, id) ? " · order " + state.contracts[id].qty + " " + L.GOOD_BY_ID[state.contracts[id].good].icon : "";
      var meta = open
        ? "Wants " + c.wants.map(function (g) { return L.GOOD_BY_ID[g].icon; }).join(" ") +
          (c.makes.length ? " · makes " + c.makes.map(function (g) { return L.GOOD_BY_ID[g].icon; }).join(" ") : "") + order +
          (match ? " · wants what you carry" : "")
        : "Permit " + money(L.permitCost(here, id));
      var afford = open ? L.canAffordTrip(state, id) : L.permitCost(here, id) <= state.money;
      var costLabel = open
        ? (days === 1 ? "1 day" : days + " days") + " · " + money(cost)
        : "Permit";
      var short = "";
      if (open && state.money < cost) short = " Drivers may take goods if your coins do not cover food.";
      html += "<button type='button' class='dest" + (match ? " match" : "") + "' data-dest='" + id + "' data-open='" + open + "' aria-pressed='" + (selectedDest === id) + "'" +
        (afford || roundOver() ? "" : " disabled") + ">" +
        "<span class='flag' aria-hidden='true'>" + flag(c.code) + "</span>" +
        "<span><span>" + esc(cityName(id)) + "</span><span class='dmeta'>" + esc(countryName(c.code) + " · " + meta + short) + "</span></span>" +
        "<span class='dcost'>" + costLabel + "</span></button>";
    });
    $("dests").innerHTML = html;
    var go = $("btn-go");
    if (roundOver()) {
      go.disabled = false;
      go.textContent = "Full game " + product().priceDisplay;
    } else if (!selectedDest) {
      go.disabled = true;
      go.textContent = "Pick a city";
    } else {
      go.disabled = false;
      go.textContent = "Travel to " + cityName(selectedDest);
    }
    $("btn-back").textContent = "Back to the bazaar";
  }

  function showView(v) {
    $("view-city").hidden = v !== "city";
    $("view-map").hidden = v !== "map";
    $("dock").hidden = v !== "city";
    $("map-dock").hidden = v !== "map";
    window.scrollTo(0, 0);
    render();
  }

  function toast(msg) {
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    $("toasts").appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }
  function floater(anchor, text, kind) {
    if (!anchor || reduced) return;
    var r = anchor.getBoundingClientRect();
    var d = document.createElement("span");
    d.className = "floater " + kind;
    d.textContent = text;
    d.style.left = (r.left + r.width / 2) + "px";
    d.style.top = r.top + "px";
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 800);
  }
  function confetti() {
    if (reduced) return;
    var colors = ["#3C1866", "#F5B942", "#146B52", "#E2B56A", "#7C4DAB"];
    for (var i = 0; i < 28; i++) {
      var d = document.createElement("i");
      d.className = "confetti";
      d.style.left = Math.random() * 100 + "%";
      d.style.background = colors[i % colors.length];
      d.style.animationDelay = (Math.random() * 0.2) + "s";
      document.body.appendChild(d);
      setTimeout(function (n) { return function () { n.remove(); }; }(d), 1100);
    }
  }

  function closeModal() {
    var root = $("modal-root");
    root.innerHTML = "";
    root.hidden = true;
    modalOpen = false;
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openModal(opts) {
    closeModal();
    lastFocus = document.activeElement;
    modalOpen = true;
    var root = $("modal-root");
    root.hidden = false;
    var actions = opts.actions || [{ label: "OK", kind: "primary" }];
    var html = "<div class='modal-back'>" +
      "<div class='sheet' role='dialog' aria-modal='true' aria-labelledby='sheet-title' tabindex='-1'>" +
      "<h2 id='sheet-title'>" + esc(opts.title) + "</h2>" + opts.html +
      "<div class='actions'></div></div></div>";
    root.innerHTML = html;
    var sheet = root.querySelector(".sheet");
    var box = root.querySelector(".actions");
    actions.forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn " + (a.kind === "good" ? "btn-good" : a.kind === "warm" ? "btn-warm" : a.kind === "ghost" ? "btn-ghost" : "btn-primary");
      b.textContent = a.label;
      if (a.disabled) b.disabled = true;
      b.addEventListener("click", function () {
        closeModal();
        if (a.onClick) a.onClick();
      });
      box.appendChild(b);
    });
    var buttons = sheet.querySelectorAll("button");
    sheet.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !opts.blocking) { e.preventDefault(); closeModal(); if (opts.onEscape) opts.onEscape(); }
      if (e.key !== "Tab" || !buttons.length) return;
      var first = buttons[0], last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    if (!opts.blocking) {
      root.querySelector(".modal-back").addEventListener("click", function (e) {
        if (e.target === e.currentTarget) { closeModal(); if (opts.onEscape) opts.onEscape(); }
      });
    }
    (buttons[0] || sheet).focus();
  }

  function openPaywall(kind) {
    var p = product();
    var lead = {
      done: "You led the caravan for one trip. That is the free round.",
      travel: "The next city is in the full game.",
      buy: "Buying another cargo is in the full game. You can still sell what you are carrying.",
      job: "More bazaar jobs are in the full game.",
      team: "Extra camels and guards are in the full game.",
      permit: "Road permits are in the full game."
    }[kind] || "The rest of the Silk Road is in the full game.";
    var shopOn = Shop.ready(p);
    var html = "<p>" + esc(lead) + "</p>" +
      "<p>The full game is <b>" + esc(p.priceDisplay) + "</b> once. You get all 11 cities, contracts, camels, guards, and the road from Xi'an to Venice. After you pay, " +
      esc(p.providerLabel || "the shop") + " emails a download. Unzip it and open index.html. It plays offline.</p>" +
      (tripNote ? "<p>Your last trip cost " + money(tripNote.cost) + ". Compare that with what you were paid when you sell.</p>" : "") +
      (shopOn ? "" : "<p>Checkout is not turned on yet, so this preview stops after one trip.</p>");
    var actions = [];
    if (shopOn) actions.push({ label: "Buy the full game for " + p.priceDisplay, kind: "primary", onClick: function () { Shop.open(p); } });
    actions.push({ label: kind === "done" ? "Sell my goods" : "Keep looking", kind: shopOn ? "ghost" : "primary" });
    openModal({ title: "The free round ends here", html: html, actions: actions });
  }

  function act(action) {
    var res = L.apply(state, action, rng);
    persist();
    return res.events;
  }

  function onBuy(id, btn) {
    if (roundOver()) { openPaywall("buy"); return; }
    var ev = act({ type: "buy", good: id, qty: qtyFor("buy", id) });
    var e = ev[0];
    if (e && e.kind === "bought") {
      Audio.play("buy");
      sellStreak = 0;
      floater(btn, "+" + e.qty + " " + L.GOOD_BY_ID[id].icon, "gain");
      floater($("wallet"), "−" + coins(e.spent), "loss");
    } else {
      Audio.play("whoops");
      toast(e && e.reason === "full" ? "The camels are full. Sell something or buy another camel." : "Not enough coins. Try a bazaar job.");
    }
    render();
    playEvents(ev.filter(function (x) { return x.kind === "milestone"; }));
  }
  function onSell(id, btn) {
    var qty = Math.max(1, Math.min(state.cargo[id], qtyFor("sell", id)));
    var ev = act({ type: "sell", good: id, qty: qty });
    /* qtyFor runs against pre-act cargo because act already changed state.
       Recompute from the event instead. */
    var e = ev[0];
    if (e && e.kind === "sold") {
      sellStreak++;
      Audio.play("sell", sellStreak);
      floater(btn, "+" + coins(e.got), "gain");
      if (tripNote) tripNote = null;
    }
    render();
    playEvents(ev.filter(function (x) { return x.kind === "milestone"; }));
  }

  function onDeliver() {
    if (!L.canDeliver(state)) return;
    var ev = act({ type: "deliver" });
    var e = ev[0];
    if (!e || e.kind !== "delivered") return;
    Audio.play("win");
    confetti();
    toast("Order delivered. You earned " + money(e.got) + ".");
    render();
    playEvents(ev.filter(function (x) { return x.kind === "milestone"; }));
  }
  function onJob() {
    if (roundOver()) { openPaywall("job"); return; }
    var ev = act({ type: "job" });
    Audio.play("sell", 1);
    floater($("btn-job"), "+" + coins(ev[0].got), "gain");
    toast("You carried goods for other merchants and earned " + money(ev[0].got) + ".");
    render();
    playEvents(ev.filter(function (x) { return x.kind === "milestone"; }));
  }

  function openTeam() {
    if (roundOver()) { openPaywall("team"); return; }
    function body() {
      var cc = L.camelCost(state);
      var maxC = state.camels >= L.CFG.maxCamels;
      var maxG = state.guards >= L.CFG.maxGuards;
      return "<p>" + state.camels + " camels · " + state.guards + " guards · " +
        money(L.dailyCost(state)) + " each day on the road (food " + money(state.camels * L.CFG.food) +
        ", guard pay " + money(state.guards * L.CFG.guardWage) + ").</p>" +
        "<div class='up'><div class='ico' aria-hidden='true'>🐫</div><div><b>Another camel</b><div class='meta'>+" +
        L.CFG.perCamel + " cargo space. Eats " + money(L.CFG.food) + " each road day. You have " +
        state.camels + " of " + L.CFG.maxCamels + ".</div></div>" +
        "<button type='button' class='btn btn-good' data-team='camel'" + (maxC || cc > state.money ? " disabled" : "") + ">" +
        (maxC ? "Max" : money(cc)) + "</button></div>" +
        "<div class='up'><div class='ico' aria-hidden='true'>🛡️</div><div><b>A guard</b><div class='meta'>Lowers the chance bandits stop you, and helps scare them off. Pay " +
        money(L.CFG.guardWage) + " each road day, plus " + money(L.CFG.guardHire) + " to hire. You have " +
        state.guards + " of " + L.CFG.maxGuards + ".</div></div>" +
        "<button type='button' class='btn btn-good' data-team='guard'" + (maxG || L.CFG.guardHire > state.money ? " disabled" : "") + ">" +
        (maxG ? "Max" : money(L.CFG.guardHire)) + "</button></div>" +
        "<button type='button' class='reset-link' data-reset='1'>Start a new game</button>";
    }
    openModal({
      title: "Your caravan",
      html: "<div id='team-body'>" + body() + "</div>",
      actions: [{ label: "Close", kind: "ghost" }]
    });
    var host = $("team-body");
    if (!host) return;
    host.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.getAttribute("data-reset")) { closeModal(); confirmReset(); return; }
      var type = b.getAttribute("data-team");
      if (!type) return;
      var ev = act({ type: type });
      var r = ev[0];
      if (r && (r.kind === "camel" || r.kind === "guard")) {
        Audio.play("buy");
        floater($("wallet"), "−" + coins(r.cost), "loss");
      }
      host.innerHTML = body();
      render();
      playEvents(ev.filter(function (x) { return x.kind === "milestone"; }));
    });
  }

  function confirmReset() {
    openModal({
      title: "Start over?",
      html: "<p>Your coins, cargo, camels, and city stamps on this device will be erased.</p>",
      actions: [
        { label: "Keep playing", kind: "primary" },
        { label: "Yes, new game", kind: "ghost", onClick: function () {
          state = L.newGame(rng);
          tripNote = null;
          lastPrices = {};
          shownMoney = state.money;
          selectedDest = null;
          persist();
          showView("city");
          tutorial();
        } }
      ]
    });
  }

  function askPermit(to) {
    if (roundOver()) { openPaywall("permit"); return; }
    var cost = L.permitCost(state.city, to);
    openModal({
      title: "Road permit",
      html: "<p>Buy a permit for the " + esc(cityName(state.city)) + " to " + esc(cityName(to)) +
        " road for " + money(cost) + "? You can use that road from then on.</p>",
      actions: [
        { label: "Buy permit", kind: "good", disabled: cost > state.money, onClick: function () {
          var ev = act({ type: "permit", to: to });
          if (ev[0] && ev[0].kind === "permit") {
            Audio.play("buy");
            toast("The road is open.");
            selectedDest = to;
          }
          render();
          playEvents(ev.filter(function (x) { return x.kind === "milestone"; }));
        } },
        { label: "Not now", kind: "ghost" }
      ]
    });
  }

  function travel() {
    if (busy) return;
    if (roundOver()) { openPaywall("travel"); return; }
    if (!selectedDest) return;
    var to = selectedDest;
    var preview = L.tripCost(state, to);
    if (state.money < preview && !L.canAffordTrip(state, to)) {
      Audio.play("whoops");
      toast("Not enough coins or goods to feed the caravan on that road.");
      return;
    }
    var ev = act({ type: "travel", to: to });
    var trip = ev.filter(function (e) { return e.kind === "travelled"; })[0];
    if (!trip) { Audio.play("whoops"); toast("That road is not open."); return; }
    selectedDest = null;
    busy = true;
    document.body.classList.add("is-busy");
    Audio.play("travel");
    tripNote = { to: to, cost: trip.cost, from: trip.from };
    var ov = $("trek");
    var line = "";
    for (var i = 0; i < Math.min(state.camels, 6); i++) line += "🐫";
    $("trek-camels").textContent = line;
    ov.hidden = false;
    var dur = reduced ? 0 : Math.min(2800, 1200 + trip.days * 280);
    var start = performance.now();
    var node = $("trek-camels");
    function paint(k, day) {
      $("trek-title").textContent = "On the road to " + cityName(to);
      $("trek-days").textContent = "Day " + day + " of " + trip.days + " · food and wages " + money(trip.cost);
      if (!reduced) {
        var from = window.innerWidth + 10;
        var toX = -((node.offsetWidth || 180) + 24);
        node.style.transform = "translateX(" + (from + (toX - from) * k) + "px)";
      }
    }
    function frame(now) {
      var k = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
      paint(k, Math.max(1, Math.ceil(k * trip.days)));
      if (k < 1) requestAnimationFrame(frame);
      else finish();
    }
    function finish() {
      ov.hidden = true;
      busy = false;
      document.body.classList.remove("is-busy");
      showView("city");
      eventDone = function () { if (roundOver()) openPaywall("done"); };
      playEvents(ev.slice());
    }
    requestAnimationFrame(frame);
  }

  function playEvents(queue) {
    if (!queue || !queue.length) {
      var done = eventDone;
      eventDone = null;
      render();
      if (done) done();
      return;
    }
    var e = queue.shift();
    function next() { playEvents(queue); }
    function info(title, body, label) {
      openModal({ title: title, html: "<p>" + esc(body) + "</p>", actions: [{ label: label || "OK", kind: "primary", onClick: next }], onEscape: next });
    }
    if (e.kind === "travelled") {
      if (e.crewTook) {
        var list = Object.keys(e.crewTook).map(function (g) { return e.crewTook[g] + " " + L.GOOD_BY_ID[g].icon + " " + goodName(g); }).join(", ");
        info("The drivers took goods", "Coins did not cover food and wages, so the drivers took some cargo: " + list + ".");
      } else next();
      return;
    }
    if (e.kind === "sandstorm") { Audio.play("whoops"); info("Sandstorm", "You waited an extra day for the storm to pass. That cost " + money(e.lost) + " in food and wages.", "Onward"); return; }
    if (e.kind === "nomads") { Audio.play("event"); info("Friendly nomads", "They gave you a gift: " + e.qty + " " + goodName(e.good) + "."); return; }
    if (e.kind === "oasis") { Audio.play("event"); info("Oasis", "Free water and fruit. You saved " + money(e.got) + "."); return; }
    if (e.kind === "story") {
      Audio.play("event");
      var fact = (CITY[e.city] && CITY[e.city].fact) || "";
      openModal({
        title: "Campfire story",
        html: "<p>A storyteller at the inn talked about " + esc(countryName(L.CITY_BY_ID[e.city].code)) + ".</p><p>" + esc(fact) + "</p>",
        actions: [{ label: "OK", kind: "primary", onClick: next }],
        onEscape: next
      });
      return;
    }
    if (e.kind === "bandits") {
      Audio.play("whoops");
      var fee = e.fee;
      var canGift = state.money >= fee;
      openModal({
        blocking: true,
        title: "Desert bandits",
        html: "<p>Bandits stop the caravan. They will leave if you pay " + money(fee) + ", or you can send guards, or try to run.</p>" +
          "<p class='meta'>Guards make a fight more likely to work. With no guards, calling them still has a small chance. Running works about half the time. A gift only works if you can pay all of it.</p>",
        actions: [
          { label: e.guards > 0 ? "Guards chase them (" + Math.round(e.guardChance * 100) + "%)" : "Call for guards (25% with none hired)", kind: "primary", onClick: function () { resolveBandits("guards", queue); } },
          { label: canGift ? "Give " + money(fee) : "Not enough coins to give " + money(fee), kind: "warm", disabled: !canGift, onClick: function () { resolveBandits("gift", queue); } },
          { label: "Run for it (50%)", kind: "ghost", onClick: function () { resolveBandits("run", queue); } }
        ]
      });
      return;
    }
    if (e.kind === "arrived") {
      Audio.play("event");
      if (e.first) toast("New stamp: " + cityName(e.city));
      next();
      return;
    }
    if (e.kind === "milestone") {
      var m = L.MILESTONES[e.index];
      Audio.play("win");
      confetti();
      if (e.final) info("Master of the Silk Road", "You reached a fortune of " + money(L.netWorth(state)) + ". You can keep trading and grow the caravan.", "Keep trading");
      else info("New rank", "You are now a " + en(m.name) + ".", "Onward");
      return;
    }
    next();
  }

  function resolveBandits(choice, queue) {
    var ev = act({ type: "bandits", choice: choice });
    var e = ev[0];
    var title = "Desert bandits";
    var msg = "They are gone.";
    if (e.kind === "scared") { msg = "Your guards chased the bandits away."; Audio.play("win"); }
    else if (e.kind === "gift") { msg = "The bandits took the gift and left. You paid " + money(e.lost) + "."; Audio.play("tap"); }
    else if (e.kind === "escaped") { msg = "The camels ran, and you got away."; Audio.play("travel"); }
    else if (e.kind === "robbed") {
      msg = e.good ? "The bandits took " + e.lost + " " + goodName(e.good) + "." : "The bandits found nothing to take.";
      Audio.play("whoops");
    }
    render();
    openModal({
      title: title,
      html: "<p>" + esc(msg) + "</p>",
      actions: [{ label: "Onward", kind: "primary", onClick: function () { playEvents(ev.slice(1).concat(queue)); } }],
      onEscape: function () { playEvents(ev.slice(1).concat(queue)); }
    });
  }

  function tutorial() {
    var steps = [
      { title: "Buy what is cheap", body: "A green Cheap tag means this city makes that good, so the price is lower. Paper is cheap in Samarkand." },
      { title: "Travel to a city that wants it", body: "Open the map. Merv wants paper, so it pays more. The road takes days, and each camel eats every day." },
      { title: "Count the real profit", body: "Sell, then look at the profit on the card. Subtract the trip cost too. The free round is one trip. The full game keeps going, all the way to Venice and Xi'an." }
    ];
    var i = 0;
    function show() {
      var last = i === steps.length - 1;
      openModal({
        title: steps[i].title,
        html: "<p>" + esc(steps[i].body) + "</p><p class='stepcount'>" + (i + 1) + " of " + steps.length + "</p>",
        actions: last
          ? [{ label: "Start trading", kind: "primary" }]
          : [
            { label: "Next", kind: "primary", onClick: function () { i++; show(); } },
            { label: "Skip", kind: "ghost" }
          ]
      });
    }
    show();
  }

  $("goods").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled || busy) return;
    if (b.hasAttribute("data-buy")) onBuy(b.getAttribute("data-buy"), b);
    else if (b.hasAttribute("data-sell")) onSell(b.getAttribute("data-sell"), b);
  });
  $("order").addEventListener("click", function (e) {
    if (e.target.closest("#btn-deliver")) onDeliver();
  });
  $("qty-group").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var v = b.getAttribute("data-qty");
    qtyMode = v === "max" ? "max" : parseInt(v, 10);
    saveRaw("wolfpack-silk-qty", qtyMode);
    Audio.play("tap");
    renderMarket();
  });
  $("banner").addEventListener("click", function (e) {
    if (e.target.closest("#banner-buy")) openPaywall("done");
  });
  $("btn-job").addEventListener("click", function () { if (!busy) onJob(); });
  $("btn-team").addEventListener("click", function () { if (!busy) { Audio.play("tap"); openTeam(); } });
  $("btn-map").addEventListener("click", function () { if (busy) return; Audio.play("tap"); selectedDest = null; showView("map"); });
  $("btn-back").addEventListener("click", function () { Audio.play("tap"); showView("city"); });
  $("btn-go").addEventListener("click", travel);
  $("dests").addEventListener("click", function (e) {
    var b = e.target.closest("[data-dest]");
    if (!b || b.disabled || busy) return;
    Audio.play("tap");
    var id = b.getAttribute("data-dest");
    if (b.getAttribute("data-open") !== "true") { askPermit(id); return; }
    selectedDest = id;
    renderMap();
    renderDests();
  });
  $("btn-sound").addEventListener("click", function () { Audio.toggle(); renderHud(); });

  render();
  persist();
  if (!storageOK) toast("Progress cannot be saved on this device.");
  if (state.pending && state.pending.type === "bandits") {
    playEvents([{ kind: "bandits", fee: state.pending.fee, guards: state.guards, guardChance: L.guardWinChance(state) }]);
  } else if (fresh) tutorial();

  window.__silk = {
    get state() { return JSON.parse(JSON.stringify(state)); },
    roundOver: roundOver
  };
})();
