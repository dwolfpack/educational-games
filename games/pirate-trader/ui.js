/* Pirate Trader v2 — DOM rendering and input. All rules live in logic.js. */
(function () {
  "use strict";
  var L = window.PirateLogic;
  var SAVE_KEY = "pirate-trader-v1"; // same key as v1: old saves are migrated on load
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- text ---------------- */
  GE.setDict({
    he: {
      title: "סוחר הים 🏴‍☠️", home: "חזרה למשחקים", sound: "צליל", day: "יום {n}", hold: "📦 {n}/{max}",
      market: "🛒 השוק בנמל", legend: "🟢 זול כאן · 🔴 מבוקש כאן · 📰 חדשות משנות מחירים",
      cheap: "🟢 זול", wanted: "🔴 מבוקש", have: "יש {n}", paid: "שילמת {p}",
      sell: "מכירה", buy: "קנייה", fish: "🎣 דיג", ship: "🛠️ ספינה", map: "🧭 הפלגה", office: "🏢 משרד",
      waitNext: "⏩ יום {n}", back: "↩️ חזרה", sailTo: "⛵ הפליגו!", pickDest: "בחרו נמל", mapTitle: "🗺️ לאן מפליגים?",
      days: "{n} ימים", day1: "יום אחד", supplies: "🪙{n} שכר ואספקה", makes: "מייצר", wants: "רוצה",
      locked: "🔒 צריך מפות ניווט", here: "אתם כאן",
      sailing: "מפליגים ל{port}…", sailingDay: "יום {d}", skip: "⏩ דילוג",
      rank0: "מלח צעיר", nextGoal: "היעד הבא: {goal}", allDone: "הגעתם לכל היעדים! 🌍", fortune: "הון: {v}",
      harborTitle: "🧑‍✈️ מנהל הנמל", harborQ: "אהוי! באיזו מדינה נמצא הנמל {port}?",
      quizRight: "נכון! 🎉 קיבלתם {r} טיפ.", quizWrong: "כמעט! הנמל נמצא ב{country}.",
      firstVisit: "נמל חדש! 🗺️",
      cantFull: "הספינה מלאה! 📦 מכרו משהו או שדרגו את המחסן.", cantMoney: "אין מספיק מטבעות — נסו לדוג 🎣 או לקחת הלוואה 🏦",
      fished: "דגתם דגים ומכרתם אותם: {n} 🐟",
      upTitle: "🛠️ שדרוג: {ship}", level: "רמה {n}", maxed: "מקסימום",
      up_hold: "מחסן גדול יותר", up_hold_d: "+10 מקום למטען (אבל קצת יותר אספקה)",
      up_sails: "מפרשים מהירים", up_sails_d: "הפלגות קצרות יותר, וקל יותר לברוח",
      up_cannons: "תותחים", up_cannons_d: "ניצחון בתחרות הכדורים מול שודדים",
      up_hull: "גוף ספינה חזק", up_hull_d: "מאבדים פחות מטען בסערות",
      up_charts: "מפות ניווט (לכל הצי)", up_charts_d: "פותח נמלים באסיה ובאוקיאניה",
      close: "סגירה", reset: "להתחיל משחק חדש", resetQ: "להתחיל מההתחלה? כל ההתקדמות תימחק.",
      resetYes: "כן, משחק חדש", resetNo: "לא, להמשיך",
      pirates: "🏴‍☠️ שודדי ים!", piratesBody: "קפטן זקן-מצחיק חוסם את {ship} ומבקש מס של {toll}",
      flee: "⛵ לברוח ({p}%)", fight: "💥 תחרות כדורים ({p}%) · פרס {loot}", pay: "🤝 לשלם {toll}",
      fled: "זזזום! ברחתם מהשודדים 💨", caught: "הם השיגו אתכם… שילמתם {n}",
      fightWon: "ספלאש! ניצחתם בתחרות! +{n}", fightLost: "אופס, הם ניצחו הפעם. שילמתם {n}",
      paidToll: "השודדים מנופפים לשלום 👋 (שילמתם {n})",
      storm: "⛈️ סערה!", stormLost: "{n} {good} נפלו לים.", stormSafe: "הספינה החזקה שמרה על כל המטען! 💪", stormEmpty: "הספינה התנדנדה, אבל לא היה מטען לאבד.",
      treasure: "🏝️ אי מטמון!", treasureBody: "מצאתם תיבה עם {n}!",
      dolphins: "🐬 דולפינים!", dolphinsBody: "דולפינים שוחים ליד הספינה. עובדה על {country}:",
      tailwind: "🌬️ רוח גבית!", tailwindBody: "הגעתם מהר יותר וחסכתם {n} אספקה.",
      crewTook: "לא היו מספיק מטבעות לאספקה, אז הצוות לקח מטען כתשלום: {list}",
      ok: "יופי!", onward: "ממשיכים ⛵",
      milestone: "דרגה חדשה!", milestoneBody: "אתם עכשיו {name}! {icon}",
      win: "קברניט אגדי! 👑", winBody: "הגעתם להון של {v}! אפשר להמשיך לבנות צי ולהגיע לאימפריית מסחר 🏰",
      keepPlaying: "ממשיכים להפליג",
      tutTitle: "ברוכים הבאים, קברניט! ⚓",
      tutBody: "<p>🟢 קנו סחורה <b>זולה</b> בנמל, והפליגו לנמל שבו היא <b>מבוקשת</b> 🔴.</p><p>📦 בכרטיס הספינה רואים את המטען, כמה שילמתם ומה הרווח.</p><p>🚢 כשתתעשרו – קנו עוד ספינות! כל ספינה מפליגה בנפרד, ו-⏩ מקדם את הזמן.</p><p>🏢 במשרד: חדשות שמזיזות מחירים, חוזי משלוח, בנק ופנקס רווחים.</p>",
      tutGo: "יאללה, מפליגים!",
      noSave: "שימו לב: ההתקדמות לא תישמר במכשיר הזה.",
      docked: "📍 ב{port}", atSea: "⛵ → {port} · עוד {n} ימים", atSea1: "⛵ → {port} · מחר",
      seaTitle: "{ship} בים", seaBody: "בדרך ל{port}. מגיעה ביום {d}.", seaFF: "⏩ קדימה ליום {d}",
      seaOther: "בינתיים אפשר לסחור עם ספינה אחרת בצי.",
      shipType: "{type} · {hold} מקום · {speed} ק\"מ ליום",
      emptyHold: "המחסן ריק. קנו סחורה בשוק 🛒",
      mHeadGood: "סחורה", mHeadQty: "כמות", mHeadPaid: "שילמת", mHeadHere: "כאן", mHeadPL: "רווח",
      mTotal: "שווי המטען כאן: {v}",
      bestSeen: "💡 הכי יקר שראיתם: {port} {p} (יום {d})",
      newsUp: "📰 +{p}%", newsDown: "📰 −{p}%",
      contractHere: "📜 חוזה: {qty} ל{port}",
      deliverTitle: "📜 חוזים למסירה כאן", deliverBtn: "מסירה: {qty} {good} · {reward}", deliverNeed: "צריך {qty} {good} (יש {have})",
      delivered: "📜 החוזה הושלם!", deliveredBody: "מסרתם {qty} {good} וקיבלתם {reward}.",
      // shipyard
      yard: "⚓ מספנה", yardIntro: "ספינה נוספת = עוד מטען ועוד הפלגות בו־זמנית. היא נכנסת לשווי ההון שלכם.",
      yardBuy: "קנייה {c}", yardNeed: "צריך {c}", yardHold: "📦 {n}", yardSpeed: "💨 {n} ק\"מ ליום", yardWage: "🧑‍✈️ {n} ליום בים", yardFee: "⚓ {n} לנמל", yardGuns: "💥 {n}", yardHull: "🛡️ {n}",
      newShip: "ספינה חדשה בצי! 🎉", newShipBody: "{ship} מחכה לכם ב{port}.",
      yardNoPort: "כל הספינות בים. חכו שאחת תגיע לנמל כדי לקנות ספינה.",
      // office
      officeTitle: "🏢 משרד החברה", tabNews: "📰 חדשות", tabContracts: "📜 חוזים", tabBank: "🏦 בנק", tabLedger: "📒 פנקס",
      noNews: "ים שקט — אין חדשות כרגע. חזרו בעוד כמה ימים.",
      newsTip: "💡 מחסור מעלה מחירים, עודף מוריד. סוחר חכם קונה בעודף ומוכר במחסור!",
      news_shortage_0: "בצורת! מעט {good} ב{port}", news_shortage_1: "פסטיבל ב{port} – כולם רוצים {good}", news_shortage_2: "ספינת {good} טבעה בדרך ל{port}",
      news_glut_0: "יבול ענק של {good} ב{port}", news_glut_1: "ב{port} נפתח מחסן {good} חדש", news_glut_2: "המחסנים ב{port} מלאים {good}",
      newsLeft: "עוד {n} ימים", newsEffectUp: "מחיר +{p}%", newsEffectDown: "מחיר −{p}%",
      newsToast: "📰 חדשות: {text}",
      cTip: "💡 חוזה משלם יותר ממחיר השוק – אבל יש תאריך יעד. מותר עד {n} חוזים פעילים.",
      cActive: "החוזים שלי", cOffers: "הצעות חדשות", cNone: "אין כרגע.",
      cLine: "{qty} {good} ל{port}", cDue: "עד יום {d} (עוד {n} ימים)", cReward: "תשלום {r}", cTake: "לוקחים",
      cFull: "יש כבר {n} חוזים פעילים", cMarket: "שווי בשוק שם ~{v}",
      contractExpired: "⏰ חוזה פג: {qty} {good} ל{port}",
      bankTip: "💡 הלוואה עולה 10%: לוקחים 1,000 ומחזירים 1,100. יש להחזיר תוך 30 יום – אחרי זה הבנק מוסיף 5% כל 10 ימים וגובה בעצמו כשספינה מגיעה לנמל.",
      debt: "חוב: {v}", debtDue: "להחזיר עד יום {d} (עוד {n} ימים)", debtLate: "⚠️ באיחור! הבנק יגבה בנמל הבא", noDebt: "אין חובות 🎉",
      borrow: "הלוואה {v}", borrowOwe: "תחזירו {v}", repay: "החזר {v}", repayAll: "החזר הכול {v}", limit: "אפשר ללוות עד {v}",
      borrowed: "🏦 קיבלתם {v}. תחזירו {o} עד יום {d}.", repaid: "🏦 החזרתם {v}.",
      lateFee: "⏰ ההלוואה באיחור", lateFeeBody: "הבנק הוסיף {v}. החוב עכשיו {d}.",
      collected: "🏦 הבנק גבה חוב", collectedBody: "הבנק לקח {v} מהקופה. נשאר חוב {d}.",
      ledgerTip: "💡 רווח = הכנסות פחות הוצאות. סחורה שקניתם ועוד לא מכרתם נראית כהוצאה עד שתמכרו אותה. השקעות (ספינות ושדרוגים) הן לא הפסד – הן נכנסות לשווי ההון.",
      l7: "7 הימים האחרונים", lAll: "מתחילת המשחק",
      lIncome: "הכנסות", lCosts: "הוצאות", lInvest: "השקעות", lProfit: "רווח מסחר", lLoan: "הלוואות",
      k_sales: "מכירות", k_contracts: "חוזים", k_treasure: "אוצרות ופרסים", k_fishing: "דיג", k_quiz: "טיפים",
      k_purchases: "קניית סחורה", k_supplies: "שכר ואספקה", k_fees: "דמי נמל", k_tolls: "מס שודדים", k_interest: "עמלות בנק",
      k_upgrades: "שדרוגים", k_ships: "ספינות", k_loan: "הלוואות שהתקבלו", k_repay: "החזרי הלוואה",
      fleetValue: "שווי הצי: {v}", sentOff: "⛵ {ship} הפליגה ל{port} ותגיע ביום {d}. עכשיו סוחרים עם {next}.",
      arrivedToast: "⚓ {ship} הגיעה ל{port}", feePaid: "דמי נמל {v}", newShipShort: "ספינה חדשה"
    },
    en: {
      title: "Pirate Trader 🏴‍☠️", home: "Back to games", sound: "Sound", day: "Day {n}", hold: "📦 {n}/{max}",
      market: "🛒 Harbour market", legend: "🟢 cheap here · 🔴 wanted here · 📰 news moves prices",
      cheap: "🟢 cheap", wanted: "🔴 wanted", have: "have {n}", paid: "paid {p}",
      sell: "Sell", buy: "Buy", fish: "🎣 Fish", ship: "🛠️ Ship", map: "🧭 Sail", office: "🏢 Office",
      waitNext: "⏩ Day {n}", back: "↩️ Back", sailTo: "⛵ Sail!", pickDest: "Pick a port", mapTitle: "🗺️ Where to, captain?",
      days: "{n} days", day1: "1 day", supplies: "🪙{n} wages & supplies", makes: "makes", wants: "wants",
      locked: "🔒 Needs navigator charts", here: "You are here",
      sailing: "Sailing to {port}…", sailingDay: "Day {d}", skip: "⏩ Skip",
      rank0: "Deckhand", nextGoal: "Next: {goal}", allDone: "Every goal reached! 🌍", fortune: "Fortune: {v}",
      harborTitle: "🧑‍✈️ Harbour master", harborQ: "Ahoy! Which country is {port} in?",
      quizRight: "Right! 🎉 Here's a {r} tip.", quizWrong: "Nearly! This port is in {country}.",
      firstVisit: "New port! 🗺️",
      cantFull: "The hold is full! 📦 Sell something or upgrade the hold.", cantMoney: "Not enough coins — try fishing 🎣 or a bank loan 🏦",
      fished: "You caught fish and sold them for {n}! 🐟",
      upTitle: "🛠️ Upgrade: {ship}", level: "Level {n}", maxed: "Max",
      up_hold: "Bigger hold", up_hold_d: "+10 cargo space (a little more supplies)",
      up_sails: "Faster sails", up_sails_d: "Shorter voyages, easier escapes",
      up_cannons: "Cannons", up_cannons_d: "Win cannonball contests with pirates",
      up_hull: "Strong hull", up_hull_d: "Lose less cargo in storms",
      up_charts: "Navigator charts (whole fleet)", up_charts_d: "Unlocks ports in Asia & Oceania",
      close: "Close", reset: "Start a new game", resetQ: "Start over? All progress will be erased.",
      resetYes: "Yes, new game", resetNo: "No, keep playing",
      pirates: "🏴‍☠️ Pirates!", piratesBody: "Captain Silly-Beard blocks the {ship} and asks for a {toll} toll.",
      flee: "⛵ Outrun them ({p}%)", fight: "💥 Cannonball contest ({p}%) · prize {loot}", pay: "🤝 Pay {toll}",
      fled: "Zoom! You got away 💨", caught: "They caught up… you paid {n}.",
      fightWon: "Splash! You won the contest! +{n}", fightLost: "Oops, they won this time. You paid {n}.",
      paidToll: "The pirates wave goodbye 👋 (you paid {n})",
      storm: "⛈️ A storm!", stormLost: "{n} {good} washed overboard.", stormSafe: "Your strong hull kept every crate safe! 💪", stormEmpty: "The ship rocked, but there was no cargo to lose.",
      treasure: "🏝️ Treasure island!", treasureBody: "You found a chest with {n}!",
      dolphins: "🐬 Dolphins!", dolphinsBody: "Dolphins race the ship. A fact about {country}:",
      tailwind: "🌬️ Tailwind!", tailwindBody: "You arrived early and saved {n} of supplies.",
      crewTook: "Coins didn't cover supplies, so the crew took cargo as pay: {list}",
      ok: "Great!", onward: "Onward ⛵",
      milestone: "New rank!", milestoneBody: "You are now a {name}! {icon}",
      win: "Legendary Captain! 👑", winBody: "You reached a fortune of {v}! Keep building your fleet towards a Trade Empire 🏰",
      keepPlaying: "Keep sailing",
      tutTitle: "Welcome aboard, captain! ⚓",
      tutBody: "<p>🟢 Buy goods that are <b>cheap</b> here and sail to a port where they're <b>wanted</b> 🔴.</p><p>📦 The ship card shows your cargo, what you paid and your profit.</p><p>🚢 When you're richer, buy more ships! Each one sails on its own, and ⏩ moves time forward.</p><p>🏢 The office has news that moves prices, delivery contracts, a bank and a ledger.</p>",
      tutGo: "Let's sail!",
      noSave: "Heads up: progress can't be saved on this device.",
      docked: "📍 in {port}", atSea: "⛵ → {port} · {n} days left", atSea1: "⛵ → {port} · tomorrow",
      seaTitle: "{ship} is at sea", seaBody: "Heading to {port}. Arrives on day {d}.", seaFF: "⏩ Skip to day {d}",
      seaOther: "Meanwhile you can trade with another ship in your fleet.",
      shipType: "{type} · {hold} space · {speed} km/day",
      emptyHold: "The hold is empty. Buy goods at the market 🛒",
      mHeadGood: "Good", mHeadQty: "Qty", mHeadPaid: "Paid", mHeadHere: "Here", mHeadPL: "Profit",
      mTotal: "Cargo worth here: {v}",
      bestSeen: "💡 Best price seen: {port} {p} (day {d})",
      newsUp: "📰 +{p}%", newsDown: "📰 −{p}%",
      contractHere: "📜 Contract: {qty} to {port}",
      deliverTitle: "📜 Contracts to deliver here", deliverBtn: "Deliver {qty} {good} · {reward}", deliverNeed: "Need {qty} {good} (have {have})",
      delivered: "📜 Contract complete!", deliveredBody: "You delivered {qty} {good} and earned {reward}.",
      yard: "⚓ Shipyard", yardIntro: "Another ship = more cargo and more voyages at the same time. It counts towards your fortune.",
      yardBuy: "Buy {c}", yardNeed: "Need {c}", yardHold: "📦 {n}", yardSpeed: "💨 {n} km/day", yardWage: "🧑‍✈️ {n}/sea-day", yardFee: "⚓ {n}/port", yardGuns: "💥 {n}", yardHull: "🛡️ {n}",
      newShip: "A new ship joins your fleet! 🎉", newShipBody: "The {ship} is waiting for you in {port}.",
      yardNoPort: "All your ships are at sea. Wait for one to reach a port to buy a ship.",
      officeTitle: "🏢 Company office", tabNews: "📰 News", tabContracts: "📜 Contracts", tabBank: "🏦 Bank", tabLedger: "📒 Ledger",
      noNews: "Quiet seas — no news right now. Check back in a few days.",
      newsTip: "💡 A shortage pushes prices up, a glut pushes them down. Smart traders buy in a glut and sell in a shortage!",
      news_shortage_0: "Drought! Little {good} in {port}", news_shortage_1: "Festival in {port} — everyone wants {good}", news_shortage_2: "A {good} ship sank on its way to {port}",
      news_glut_0: "Huge {good} harvest in {port}", news_glut_1: "A new {good} warehouse opens in {port}", news_glut_2: "{port}'s warehouses are full of {good}",
      newsLeft: "{n} days left", newsEffectUp: "price +{p}%", newsEffectDown: "price −{p}%",
      newsToast: "📰 News: {text}",
      cTip: "💡 A contract pays more than the market — but it has a deadline. Up to {n} active contracts.",
      cActive: "My contracts", cOffers: "New offers", cNone: "None right now.",
      cLine: "{qty} {good} to {port}", cDue: "by day {d} ({n} days left)", cReward: "pays {r}", cTake: "Take it",
      cFull: "You already have {n} active contracts", cMarket: "market value there ~{v}",
      contractExpired: "⏰ Contract expired: {qty} {good} to {port}",
      bankTip: "💡 A loan costs 10%: borrow 1,000, pay back 1,100. Repay within 30 days — after that the bank adds 5% every 10 days and collects by itself when a ship reaches port.",
      debt: "Debt: {v}", debtDue: "Due by day {d} ({n} days left)", debtLate: "⚠️ Late! The bank will collect at the next port", noDebt: "No debts 🎉",
      borrow: "Borrow {v}", borrowOwe: "you'll owe {v}", repay: "Repay {v}", repayAll: "Repay all {v}", limit: "You can borrow up to {v}",
      borrowed: "🏦 You got {v}. Pay back {o} by day {d}.", repaid: "🏦 You repaid {v}.",
      lateFee: "⏰ Your loan is late", lateFeeBody: "The bank added {v}. You now owe {d}.",
      collected: "🏦 The bank collected", collectedBody: "The bank took {v} from your coins. Still owed: {d}.",
      ledgerTip: "💡 Profit = income minus costs. Goods you bought but haven't sold yet show as a cost until you sell them. Investments (ships and upgrades) aren't losses — they count towards your fortune.",
      l7: "Last 7 days", lAll: "Since the start",
      lIncome: "Income", lCosts: "Costs", lInvest: "Investments", lProfit: "Trading profit", lLoan: "Loans",
      k_sales: "Sales", k_contracts: "Contracts", k_treasure: "Treasure & prizes", k_fishing: "Fishing", k_quiz: "Tips",
      k_purchases: "Buying goods", k_supplies: "Wages & supplies", k_fees: "Harbour fees", k_tolls: "Pirate tolls", k_interest: "Bank fees",
      k_upgrades: "Upgrades", k_ships: "Ships", k_loan: "Loans received", k_repay: "Loan repayments",
      fleetValue: "Fleet value: {v}", sentOff: "⛵ The {ship} sailed to {port} and arrives on day {d}. Now trading with the {next}.",
      arrivedToast: "⚓ The {ship} reached {port}", feePaid: "harbour fee {v}", newShipShort: "New ship"
    }
  });
  var t = GE.t, L10 = GE.L;

  /* ---------------- state ---------------- */
  var rng = GE.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  var state = L.migrate(GE.load(SAVE_KEY, null), rng);
  var fresh = !state;
  if (fresh) state = L.newGame(rng);
  var qtyMode = GE.load("pirate-trader-qty", 1);
  var selectedDest = null;
  var sellStreak = 0;
  var busy = false;
  var officeTab = "news";

  function save() { GE.save(SAVE_KEY, state); }
  function kit(id, title, icon) { try { if (window.EduKit) window.EduKit.award({ game: "pirate-trader", id: id, title: title, icon: icon }); } catch (e) {} }

  var COUNTRY = {};
  if (typeof COUNTRIES !== "undefined") COUNTRIES.forEach(function (c) { COUNTRY[c.code] = c; });
  function countryName(code) { return COUNTRY[code] ? L10(COUNTRY[code].name) : code.toUpperCase(); }
  function countryFact(code) { return COUNTRY[code] ? L10(COUNTRY[code].fact) : ""; }
  function goodName(id) { return L10(L.GOOD_BY_ID[id].name); }
  function goodIcon(id) { return L.GOOD_BY_ID[id].icon; }
  function portName(id) { return L10(L.PORT_BY_ID[id].name); }
  function shipName(sh) { return L.SHIP_NAMES[GE.lang][sh.nameIndex] || sh.id; }
  function typeName(type) { return L10(L.SHIPS[type].name); }
  function sh() { return L.activeShip(state); }
  function shipById(id) { return L.ship(state, id); }

  /* ---------------- ship art (SVG) ---------------- */
  var HULL = { sloop: ["#9A6334", "#6E4220"], clipper: ["#2F4858", "#1C2E39"], brig: ["#7A4527", "#4E2A15"], galleon: ["#5E3418", "#3A1E0C"] };
  // A side view of a ship. fill (0..1) shows crates on deck; colors are the goods aboard.
  function shipSVG(type, fill, colors, opts) {
    opts = opts || {};
    var T = L.SHIPS[type], W = 220, H = 150, hullTop = 104, len = type === "galleon" ? 180 : type === "clipper" ? 170 : type === "brig" ? 160 : 130;
    var x0 = (W - len) / 2, x1 = x0 + len, c = HULL[type];
    var s = "<svg viewBox='0 0 " + W + " " + H + "' class='ship-svg' aria-hidden='true'>";
    // masts and sails
    var masts = T.masts, spots = masts === 1 ? [0.5] : masts === 2 ? [0.36, 0.64] : [0.25, 0.5, 0.75];
    spots.forEach(function (k, i) {
      var mx = x0 + len * k, top = type === "galleon" ? 14 : type === "clipper" ? 8 : 22, mh = hullTop - top;
      s += "<rect x='" + (mx - 2) + "' y='" + top + "' width='4' height='" + mh + "' fill='#5B3A1E'/>";
      var sw = type === "clipper" ? 26 : type === "galleon" ? 40 : 34;
      if (type === "sloop") s += "<path d='M" + (mx + 3) + " " + (top + 6) + " L" + (mx + 3) + " " + (hullTop - 10) + " L" + (mx + 50) + " " + (hullTop - 10) + " Z' fill='#FFF8EA' stroke='#D8C9A8'/>";
      else for (var r = 0; r < (type === "brig" ? 2 : 3); r++) {
        var sy = top + 6 + r * (mh - 16) / (type === "brig" ? 2 : 3), shh = (mh - 22) / (type === "brig" ? 2 : 3);
        var ww = sw - r * -4;
        s += "<path d='M" + (mx - ww / 2) + " " + sy + " Q" + mx + " " + (sy + 4) + " " + (mx + ww / 2) + " " + sy + " L" + (mx + ww / 2 + 2) + " " + (sy + shh) + " Q" + mx + " " + (sy + shh + 6) + " " + (mx - ww / 2 - 2) + " " + (sy + shh) + " Z' fill='" + (i % 2 ? "#FFF3DC" : "#FFF8EA") + "' stroke='#D8C9A8'/>";
      }
      if (i === 0 || masts === 1) s += "<path d='M" + mx + " " + top + " l18 5 l-18 5 z' fill='" + (opts.flag || "#E0573D") + "'/>";
    });
    // crates on deck
    var crates = Math.round(fill * (type === "galleon" ? 12 : type === "brig" ? 9 : type === "clipper" ? 7 : 6));
    var cw = 13, startX = x0 + 18;
    for (var k = 0; k < crates; k++) {
      var row = k % 2, col = Math.floor(k / 2);
      var cx = startX + col * (cw + 2) + row * 6, cy = hullTop - 12 - row * 11;
      if (cx + cw > x1 - 20) break;
      var col2 = colors.length ? colors[k % colors.length] : "#C79A5B";
      s += "<rect x='" + cx + "' y='" + cy + "' width='" + cw + "' height='11' rx='2' fill='" + col2 + "' stroke='rgba(0,0,0,.35)'/><line x1='" + cx + "' y1='" + (cy + 5.5) + "' x2='" + (cx + cw) + "' y2='" + (cy + 5.5) + "' stroke='rgba(0,0,0,.25)'/>";
    }
    // hull
    s += "<path d='M" + x0 + " " + hullTop + " L" + x1 + " " + hullTop + " L" + (x1 - 16) + " " + (hullTop + 30) + " Q" + (W / 2) + " " + (hullTop + 38) + " " + (x0 + 14) + " " + (hullTop + 30) + " Z' fill='" + c[0] + "' stroke='" + c[1] + "' stroke-width='2'/>";
    s += "<path d='M" + (x0 + 4) + " " + (hullTop + 9) + " L" + (x1 - 4) + " " + (hullTop + 9) + "' stroke='" + (type === "galleon" ? "#E2B45A" : "rgba(255,255,255,.35)") + "' stroke-width='3'/>";
    var ports = T.guns + 1 + (type === "galleon" ? 3 : 0);
    for (var p = 0; p < ports; p++) s += "<circle cx='" + (x0 + 30 + p * (len - 60) / Math.max(1, ports - 1)) + "' cy='" + (hullTop + 18) + "' r='3.2' fill='#1A1208'/>";
    s += "</svg>";
    return s;
  }
  function cargoColors(ship) {
    var out = [];
    L.GOODS.forEach(function (g) { if (ship.cargo[g.id] > 0) out.push(g.color); });
    return out;
  }

  /* ---------------- HUD ---------------- */
  var shownMoney = state.money;
  function renderHud() {
    var w = $("wallet");
    if (shownMoney !== state.money) GE.countUp(w, shownMoney, state.money);
    else w.textContent = GE.money(state.money);
    shownMoney = state.money;
    var dc = $("debt-chip");
    dc.hidden = !(state.debt > 0);
    dc.textContent = "🏦 −" + GE.num(Math.ceil(state.debt));
    dc.classList.toggle("late", state.debt > 0 && state.day > state.loanDue);
    $("btn-sound").textContent = GE.isMuted() ? "🔇" : "🔊";
    $("btn-sound").setAttribute("aria-label", t("sound"));
    $("btn-lang").textContent = GE.lang === "he" ? "EN" : "עב";
    $("btn-lang").setAttribute("aria-label", GE.lang === "he" ? "English" : "עברית");
    $("btn-home").setAttribute("aria-label", t("home"));
    document.title = t("title");
  }

  /* ---------------- fleet bar ---------------- */
  function renderFleet() {
    var html = "";
    state.fleet.forEach(function (x) {
      var st = x.sea
        ? ((x.sea.arrive - state.day) <= 1 ? t("atSea1", { port: portName(x.sea.to) }) : t("atSea", { port: portName(x.sea.to), n: x.sea.arrive - state.day }))
        : t("docked", { port: portName(x.port) });
      var k = x.sea ? Math.min(1, (state.day - x.sea.depart) / Math.max(1, x.sea.arrive - x.sea.depart)) : 0;
      html += "<button type='button' role='tab' class='fleet-ship" + (x.id === state.active ? " on" : "") + (x.sea ? " sea" : "") + "' data-ship='" + x.id + "' aria-selected='" + (x.id === state.active) + "'>" +
        "<span class='fs-art'>" + shipSVG(x.type, L.cargoCount(state, x) / L.capacity(state, x), cargoColors(x)) + "</span>" +
        "<span class='fs-txt'><b>" + GE.esc(shipName(x)) + "</b><small>" + GE.esc(st) + "</small>" +
        (x.sea ? "<span class='fs-prog'><i style='width:" + Math.round(k * 100) + "%'></i></span>" : "") + "</span></button>";
    });
    html += "<button type='button' class='fleet-add' id='btn-yard' aria-label='" + GE.esc(t("yard")) + "'><span>＋</span><small>" + GE.esc(t("yard")) + "</small></button>";
    $("fleet").innerHTML = html;
  }

  /* ---------------- ship card: art, hold, manifest ---------------- */
  function renderShipCard() {
    var x = sh(), T = L.SHIPS[x.type], cap = L.capacity(state, x), n = L.cargoCount(state, x);
    $("ship-name").textContent = shipName(x);
    $("ship-sub").textContent = t("shipType", { type: typeName(x.type), hold: cap, speed: GE.num(L.speed(state, x)) });
    var hc = $("hold-chip");
    hc.textContent = t("hold", { n: n, max: cap });
    hc.classList.toggle("full", n >= cap);
    $("stage-ship").innerHTML = shipSVG(x.type, n / cap, cargoColors(x));
    $("stage-ship").classList.toggle("sailing", !!x.sea);
    $("stage-town").textContent = x.sea ? "" : "🏘️";
    // hold grid: one square per unit (or per 2 units on big ships)
    var per = Math.max(1, Math.ceil(cap / 60)), slots = Math.ceil(cap / per), html = "", used = 0, labels = [];
    L.GOODS.forEach(function (g) {
      var q = x.cargo[g.id]; if (!q) return;
      var sq = Math.ceil(q / per);
      labels.push(q + " " + goodName(g.id));
      for (var i = 0; i < sq && used < slots; i++, used++) html += "<i class='slot' style='--c:" + g.color + "'>" + (i === 0 ? g.icon : "") + "</i>";
    });
    for (; used < slots; used++) html += "<i class='slot empty'></i>";
    var hold = $("hold");
    hold.innerHTML = html;
    hold.setAttribute("aria-label", t("hold", { n: n, max: cap }) + (labels.length ? ": " + labels.join(", ") : ""));
    hold.style.setProperty("--cols", String(Math.min(slots, cap > 60 ? 20 : 10)));
    // manifest
    var m = $("manifest");
    if (!n) { m.innerHTML = "<p class='empty'>" + GE.esc(t("emptyHold")) + "</p>"; return; }
    var rows = "<div class='mrow mhead'><span>" + t("mHeadGood") + "</span><span>" + t("mHeadQty") + "</span><span>" + t("mHeadPaid") + "</span><span>" + t("mHeadHere") + "</span><span>" + t("mHeadPL") + "</span></div>", total = 0;
    L.GOODS.forEach(function (g) {
      var q = x.cargo[g.id]; if (!q) return;
      var here = x.port ? L.sellPrice(state, x.port, g.id) : null, pl = here == null ? null : (here - x.paid[g.id]) * q;
      if (here != null) total += here * q;
      rows += "<div class='mrow'><span><span class='dot' style='--c:" + g.color + "'></span>" + g.icon + " " + GE.esc(goodName(g.id)) + "</span><span class='num'>" + q + "</span><span class='num'>🪙" + x.paid[g.id] + "</span><span class='num'>" + (here == null ? "—" : "🪙" + here) + "</span>" +
        "<span class='num " + (pl == null ? "" : pl >= 0 ? "pos" : "neg") + "'>" + (pl == null ? "—" : (pl >= 0 ? "+" : "−") + GE.num(Math.abs(pl))) + "</span></div>";
    });
    if (x.port) rows += "<div class='mtotal'>" + GE.esc(t("mTotal", { v: GE.money(total) })) + "</div>";
    m.innerHTML = rows;
  }

  function renderSeaBox() {
    var x = sh(), box = $("seabox");
    box.hidden = !x.sea;
    $("porthead").hidden = $("marketcard").hidden = !!x.sea;
    if (!x.sea) return;
    var others = state.fleet.some(function (o) { return !o.sea; });
    var k = Math.min(1, (state.day - x.sea.depart) / Math.max(1, x.sea.arrive - x.sea.depart));
    box.innerHTML = "<h2>⛵ " + GE.esc(t("seaTitle", { ship: shipName(x) })) + "</h2><p>" + GE.esc(t("seaBody", { port: portName(x.sea.to), d: x.sea.arrive })) + "</p>" +
      "<div class='voy-bar'><span>" + GE.flag(L.PORT_BY_ID[x.sea.from].code) + "</span><div class='track'><i style='width:" + Math.round(k * 100) + "%'></i><b style='inset-inline-start:" + Math.round(k * 100) + "%'>⛵</b></div><span>" + GE.flag(L.PORT_BY_ID[x.sea.to].code) + "</span></div>" +
      (others ? "<p class='soft'>" + GE.esc(t("seaOther")) + "</p>" : "") +
      "<button type='button' class='ge-btn ge-btn-primary' id='btn-ff'>" + GE.esc(t("seaFF", { d: L.nextArrival(state) })) + "</button>";
  }

  /* ---------------- port view ---------------- */
  function renderPort() {
    var x = sh();
    renderFleet();
    renderShipCard();
    renderSeaBox();
    $("day-chip").textContent = "📅 " + t("day", { n: state.day });
    var M = L.MILESTONES, w = L.netWorth(state);
    var rank = state.milestone > 0 ? M[state.milestone - 1] : null;
    $("rank-label").textContent = (rank ? rank.icon + " " + L10(rank.name) : "🧒 " + t("rank0")) + " · " + t("fortune", { v: GE.money(w) });
    if (state.milestone < M.length) {
      var next = M[state.milestone], prev = state.milestone > 0 ? M[state.milestone - 1].at : 0;
      $("goal-label").textContent = t("nextGoal", { goal: next.icon + " " + GE.money(next.at) });
      $("goal-fill").style.transform = "scaleX(" + Math.max(0, Math.min(1, (w - prev) / (next.at - prev))).toFixed(3) + ")";
    } else { $("goal-label").textContent = t("allDone"); $("goal-fill").style.transform = "scaleX(1)"; }
    if (!x.sea) {
      var p = L.PORT_BY_ID[x.port];
      $("port-flag").textContent = GE.flag(p.code);
      $("port-name").textContent = portName(p.id);
      $("port-sub").textContent = countryName(p.code);
      renderDeliver(); renderHarbor(); renderMarket();
    } else { $("harbor").hidden = true; $("deliver").hidden = true; }
    $("market-title").textContent = t("market");
    $("legend").textContent = t("legend");
    var atSea = L.atSea(state).length;
    $("btn-wait").textContent = atSea ? t("waitNext", { n: L.nextArrival(state) }) : t("fish");
    $("btn-wait").disabled = !atSea && !!x.sea;
    $("btn-office").textContent = t("office");
    $("btn-ship").textContent = t("ship");
    $("btn-ship").disabled = !!x.sea;
    $("btn-map").textContent = t("map");
    $("btn-map").disabled = !!x.sea;
  }

  function renderDeliver() {
    var x = sh(), box = $("deliver");
    var here = state.contracts.filter(function (c) { return c.status === "active" && c.to === x.port; });
    box.hidden = !here.length;
    if (!here.length) return;
    var html = "<h2>" + t("deliverTitle") + "</h2>";
    here.forEach(function (c) {
      var ok = L.deliverable(state, c, x);
      html += ok
        ? "<button type='button' class='ge-btn ge-btn-good' data-deliver='" + c.id + "'>" + GE.esc(t("deliverBtn", { qty: c.qty, good: goodIcon(c.good) + " " + goodName(c.good), reward: GE.money(c.reward) })) + "</button>"
        : "<p class='soft'>" + GE.esc(t("deliverNeed", { qty: c.qty, good: goodIcon(c.good), have: x.cargo[c.good] })) + "</p>";
    });
    box.innerHTML = html;
  }

  function renderHarbor() {
    var box = $("harbor"), x = sh(), q = x.quiz;
    if (!q || q.port !== x.port || (q.done && !q.result)) { box.hidden = true; return; }
    box.hidden = false;
    var p = L.PORT_BY_ID[q.port];
    var html = "<h2>" + t("harborTitle") + "</h2>";
    if (!q.done) {
      html += "<p>" + GE.esc(t("harborQ", { port: portName(p.id) })) + "</p><div class='quiz-opts'>";
      q.options.forEach(function (code) { html += "<button type='button' class='ge-btn ge-btn-ghost' data-quiz='" + code + "'><span class='flag'>" + GE.flag(code) + "</span> " + GE.esc(countryName(code)) + "</button>"; });
      html += "</div>";
    } else {
      html += "<p>" + GE.esc(q.result === "right" ? t("quizRight", { r: GE.money(L.CFG.quizReward) }) : t("quizWrong", { country: countryName(p.code) })) + "</p>";
      var fact = countryFact(p.code);
      if (fact) html += "<p class='fact'>💡 " + GE.esc(fact) + "</p>";
    }
    box.innerHTML = html;
  }

  function bestSeen(goodId, exceptPort) {
    var best = null;
    Object.keys(state.seen).forEach(function (pid) {
      if (pid === exceptPort) return;
      var o = state.seen[pid][goodId];
      if (o && (!best || o.s > best.s)) best = { port: pid, s: o.s, d: o.d };
    });
    return best;
  }

  var lastPrices = {};
  function renderMarket() {
    var x = sh(), list = $("goods"), rows = [];
    L.GOODS.forEach(function (g) {
      var bp = L.buyPrice(state, x.port, g.id), sp = L.sellPrice(state, x.port, g.id);
      var tag = L.tagFor(x.port, g.id), news = L.newsFor(state, x.port, g.id);
      var have = x.cargo[g.id], paid = x.paid[g.id];
      var sellCls = have > 0 ? (sp >= paid ? " profit" : " loss") : "";
      var con = state.contracts.filter(function (c) { return c.status === "active" && c.good === g.id; })[0];
      var best = have > 0 ? bestSeen(g.id, x.port) : null;
      rows.push(
        "<div class='good' data-good='" + g.id + "'>" +
          "<div class='good-icon' aria-hidden='true'><span class='gchip' style='--c:" + g.color + "'>" + g.icon + "</span></div>" +
          "<div><div class='good-name'>" + GE.esc(goodName(g.id)) + "</div><div class='good-meta'>" +
            (tag === "cheap" ? "<span class='tag tag-cheap'>" + t("cheap") + "</span>" : "") +
            (tag === "wanted" ? "<span class='tag tag-wanted'>" + t("wanted") + "</span>" : "") +
            (news ? "<span class='tag tag-news " + news.kind + "'>" + t(news.kind === "shortage" ? "newsUp" : "newsDown", { p: Math.round(Math.abs(news.mult - 1) * 100) }) + "</span>" : "") +
            (con ? "<span class='tag tag-con'>" + GE.esc(t("contractHere", { qty: con.qty, port: portName(con.to) })) + "</span>" : "") +
            (have > 0 ? "<span class='have'>" + t("have", { n: have }) + "</span><span>" + t("paid", { p: "🪙" + paid }) + "</span>" : "") +
          "</div>" + (best && best.s > sp ? "<div class='best'>" + GE.esc(t("bestSeen", { port: portName(best.port), p: "🪙" + best.s, d: best.d })) + "</div>" : "") + "</div>" +
          "<button type='button' class='ge-btn trade sell" + sellCls + "' data-sell='" + g.id + "'" + (have > 0 ? "" : " disabled") +
            " aria-label='" + GE.esc(t("sell") + " " + goodName(g.id) + " 🪙" + sp) + "'>" + t("sell") + "<b>🪙" + sp + "</b></button>" +
          "<button type='button' class='ge-btn trade buy' data-buy='" + g.id + "'" +
            " aria-label='" + GE.esc(t("buy") + " " + goodName(g.id) + " 🪙" + bp) + "'>" + t("buy") + "<b>🪙" + bp + "</b></button>" +
        "</div>");
    });
    list.innerHTML = rows.join("");
    L.GOODS.forEach(function (g) {
      var key = x.port + ":" + g.id, bp = L.buyPrice(state, x.port, g.id);
      if (lastPrices[key] != null && lastPrices[key] !== bp) GE.flash(list.querySelector("[data-buy='" + g.id + "']"), bp > lastPrices[key] ? "up" : "down");
      lastPrices[key] = bp;
    });
    document.querySelectorAll("#qty-group button").forEach(function (b) { b.setAttribute("aria-pressed", String(String(qtyMode) === b.getAttribute("data-qty"))); });
  }

  function qtyFor(kind, goodId) {
    if (qtyMode === "max") return kind === "buy" ? Math.max(1, L.maxBuy(state, goodId)) : sh().cargo[goodId];
    return qtyMode;
  }

  /* ---------------- actions ---------------- */
  function act(action) {
    var res = L.apply(state, action, rng);
    save();
    return { events: res.events };
  }
  function onBuy(goodId, btn) {
    var r = act({ type: "buy", good: goodId, qty: qtyFor("buy", goodId) });
    var e = r.events[0];
    if (e.kind === "bought") {
      GE.sfx("buy");
      GE.float(btn, "+" + e.qty + " " + goodIcon(goodId), "info");
      GE.float($("wallet"), "−" + GE.num(e.spent), "loss");
      sellStreak = 0;
      render();
      GE.bump($("hold"));
    } else { GE.sfx("whoops"); GE.toast(e.reason === "full" ? t("cantFull") : t("cantMoney")); render(); }
    handleSide(r.events);
  }
  function onSell(goodId, btn) {
    var r = act({ type: "sell", good: goodId, qty: Math.max(1, qtyFor("sell", goodId)) });
    var e = r.events[0];
    if (e && e.kind === "sold") {
      sellStreak++;
      GE.sfx("sell", { streak: sellStreak });
      GE.coinBurst(btn, $("wallet"), Math.min(10, 3 + e.qty));
      GE.float(btn, "+" + GE.num(e.got), "gain");
    }
    render(); handleSide(r.events);
  }
  function onQuiz(code) {
    var r = act({ type: "quiz", answer: code });
    var e = r.events.filter(function (x) { return x.kind === "quiz"; })[0];
    if (!e) return;
    sh().quiz.result = e.right ? "right" : "wrong"; save();
    if (e.right) { GE.sfx("coin"); GE.coinBurst($("harbor"), $("wallet"), 5); } else GE.sfx("whoops");
    render(); handleSide(r.events);
  }
  function onDeliver(id) {
    var r = act({ type: "deliver", contract: Number(id) });
    var e = r.events.filter(function (x) { return x.kind === "delivered"; })[0];
    if (!e) { GE.sfx("whoops"); return; }
    GE.sfx("win"); GE.coinBurst($("deliver"), $("wallet"), 10);
    var c = e.contract;
    GE.modal({ icon: "📜", title: t("delivered"), body: "<p class='event-big'>" + GE.esc(t("deliveredBody", { qty: c.qty, good: goodIcon(c.good) + " " + goodName(c.good), reward: GE.money(c.reward) })) + "</p>", actions: [{ label: t("ok") }] });
    if (state.stats.contracts === 1) kit("first-contract", GE.lang === "he" ? "חוזה ראשון הושלם" : "First contract delivered", "📜");
    render(); handleSide(r.events);
  }
  function onWait() {
    if (busy) return;
    var x = sh();
    if (!L.atSea(state).length) {
      if (x.sea) return;
      var r = act({ type: "fish" });
      GE.sfx("coin"); GE.coinBurst($("btn-wait"), $("wallet"), 4);
      var f = r.events.filter(function (e) { return e.kind === "fished"; })[0];
      if (f) GE.toast(t("fished", { n: GE.money(f.got) }));
      render(); handleSide(r.events);
      return;
    }
    runWait([]);
  }

  /* ---------------- shipyard ---------------- */
  function openYard() {
    var body = document.createElement("div");
    function fill() {
      var home = sh().port || (state.fleet.filter(function (x) { return !x.sea; })[0] || {}).port;
      var html = "<p class='soft'>" + GE.esc(t("yardIntro")) + "</p>" + (home ? "" : "<p class='warn'>" + GE.esc(t("yardNoPort")) + "</p>") + "<div class='yard'>";
      L.SHIP_TYPES.forEach(function (type) {
        var T = L.SHIPS[type];
        if (!T.price) return;
        var can = home && state.money >= T.price;
        html += "<div class='yard-ship'><div class='ya'>" + shipSVG(type, 0.5, ["#C79A5B", "#8B5A3C"]) + "</div><div><div class='uname'>" + GE.esc(typeName(type)) + "</div><div class='udesc'>" + GE.esc(L10(T.desc)) + "</div>" +
          "<div class='ystats'><span>" + t("yardHold", { n: T.hold }) + "</span><span>" + t("yardSpeed", { n: GE.num(T.speed) }) + "</span><span>" + t("yardWage", { n: T.wage }) + "</span><span>" + t("yardFee", { n: T.fee }) + "</span>" + (T.guns ? "<span>" + t("yardGuns", { n: T.guns }) + "</span>" : "") + (T.hull ? "<span>" + t("yardHull", { n: T.hull }) + "</span>" : "") + "</div></div>" +
          "<button type='button' class='ge-btn ge-btn-good ge-btn-sm' data-buyship='" + type + "'" + (can ? "" : " disabled") + ">" + (can ? t("yardBuy", { c: GE.money(T.price) }) : t("yardNeed", { c: GE.money(T.price) })) + "</button></div>";
      });
      html += "</div><p class='soft'>" + GE.esc(t("fleetValue", { v: GE.money(L.fleetValue(state)) })) + "</p>";
      body.innerHTML = html;
    }
    fill();
    body.addEventListener("click", function (e) {
      var b = e.target.closest("[data-buyship]"); if (!b || b.disabled) return;
      var r = act({ type: "buyShip", ship: b.getAttribute("data-buyship") });
      var ev = r.events.filter(function (x) { return x.kind === "newShip"; })[0];
      if (!ev) { GE.sfx("whoops"); return; }
      GE.sfx("upgrade"); GE.confetti();
      var ns = shipById(ev.ship);
      render();
      GE.modal({ icon: "🚢", title: t("newShip"), body: "<div class='ya big'>" + shipSVG(ns.type, 0, []) + "</div><p class='event-big'>" + GE.esc(t("newShipBody", { ship: shipName(ns), port: portName(ns.port) })) + "</p>", actions: [{ label: t("ok") }] });
      if (state.fleet.length === 2) kit("second-ship", GE.lang === "he" ? "ספינה שנייה בצי" : "A second ship", "🚢");
      if (state.fleet.length === 4) kit("fleet-4", GE.lang === "he" ? "צי של 4 ספינות" : "A fleet of 4", "⚓");
      handleSide(r.events);
    });
    GE.modal({ icon: "⚓", title: t("yard"), body: body, actions: [{ label: t("close"), kind: "ghost" }] });
  }

  /* ---------------- ship upgrades ---------------- */
  function openShip() {
    var body = document.createElement("div");
    function fill() {
      var x = sh(), html = "<div class='ups'>";
      L.UPGRADE_IDS.forEach(function (id) {
        var U = L.UPGRADES[id], lvl = x.up[id], maxed = L.upgradeMaxed(state, id, x), cost = L.upgradeCost(state, id, x);
        html += "<div class='up'><div class='ico'>" + U.icon + "</div><div><div class='uname'>" + t("up_" + id) + "</div><div class='udesc'>" + t("up_" + id + "_d") + "</div>" +
          "<div class='lvl'>" + t("level", { n: lvl }) + " / " + U.max + "</div></div>" +
          "<button type='button' class='ge-btn ge-btn-good ge-btn-sm' data-up='" + id + "'" + (maxed || cost > state.money ? " disabled" : "") + ">" + (maxed ? t("maxed") : GE.money(cost)) + "</button></div>";
      });
      html += "<div class='up'><div class='ico'>🗺️</div><div><div class='uname'>" + t("up_charts") + "</div><div class='udesc'>" + t("up_charts_d") + "</div></div>" +
        "<button type='button' class='ge-btn ge-btn-good ge-btn-sm' data-up='charts'" + (state.charts || state.money < L.CHARTS_COST ? " disabled" : "") + ">" + (state.charts ? "✓" : GE.money(L.CHARTS_COST)) + "</button></div>";
      html += "</div><button type='button' class='reset-link' data-reset='1'>" + t("reset") + "</button>";
      body.innerHTML = html;
    }
    fill();
    body.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-up")) {
        var r = act({ type: "upgrade", which: b.getAttribute("data-up") });
        if (r.events[0].kind === "upgraded") { GE.sfx("upgrade"); GE.float(b, "⭐", "gain"); GE.float($("wallet"), "−" + GE.num(r.events[0].cost), "loss"); }
        fill(); render(); handleSide(r.events);
      } else if (b.hasAttribute("data-reset")) confirmReset();
    });
    GE.modal({ icon: "⛵", title: t("upTitle", { ship: shipName(sh()) }), body: body, actions: [{ label: t("close"), kind: "ghost" }] });
  }
  function confirmReset() {
    GE.modal({
      icon: "🔄", title: t("reset"), body: "<p>" + t("resetQ") + "</p>",
      actions: [
        { label: t("resetNo"), kind: "primary" },
        { label: t("resetYes"), kind: "ghost", onClick: function () { state = L.newGame(rng); lastPrices = {}; shownMoney = state.money; save(); showView("port"); render(); showTutorial(); } }
      ]
    });
  }

  /* ---------------- office: news, contracts, bank, ledger ---------------- */
  function newsText(n) { return t("news_" + n.kind + "_" + n.story, { good: goodName(n.good), port: portName(n.port) }); }
  function openOffice(tab) {
    if (tab) officeTab = tab;
    var body = document.createElement("div");
    function fill() {
      var tabs = ["news", "contracts", "bank", "ledger"];
      var html = "<div class='otabs' role='tablist'>" + tabs.map(function (k) {
        return "<button type='button' role='tab' data-tab='" + k + "' aria-selected='" + (k === officeTab) + "'>" + t("tab" + k.charAt(0).toUpperCase() + k.slice(1)) + "</button>";
      }).join("") + "</div><div class='opane'>";
      if (officeTab === "news") {
        html += "<p class='tip'>" + GE.esc(t("newsTip")) + "</p>";
        if (!state.news.length) html += "<p class='soft'>" + GE.esc(t("noNews")) + "</p>";
        state.news.slice().sort(function (a, b) { return b.from - a.from; }).forEach(function (n) {
          var p = L.PORT_BY_ID[n.port], pct = Math.round(Math.abs(n.mult - 1) * 100);
          html += "<div class='paper " + n.kind + "'><div class='ph'>" + GE.flag(p.code) + " " + goodIcon(n.good) + "</div><div><b>" + GE.esc(newsText(n)) + "</b>" +
            "<small>" + GE.esc(t(n.kind === "shortage" ? "newsEffectUp" : "newsEffectDown", { p: pct })) + " · " + GE.esc(t("newsLeft", { n: Math.max(0, n.until - state.day) })) + "</small></div></div>";
        });
      } else if (officeTab === "contracts") {
        html += "<p class='tip'>" + GE.esc(t("cTip", { n: L.CFG.contractMax })) + "</p>";
        var active = state.contracts.filter(function (c) { return c.status === "active"; }), offers = state.contracts.filter(function (c) { return c.status === "offer"; });
        html += "<h3>" + t("cActive") + "</h3>" + (active.length ? "" : "<p class='soft'>" + t("cNone") + "</p>");
        active.forEach(function (c) { html += contractRow(c, false); });
        html += "<h3>" + t("cOffers") + "</h3>" + (offers.length ? "" : "<p class='soft'>" + t("cNone") + "</p>");
        offers.forEach(function (c) { html += contractRow(c, active.length < L.CFG.contractMax); });
        if (active.length >= L.CFG.contractMax && offers.length) html += "<p class='soft'>" + GE.esc(t("cFull", { n: L.CFG.contractMax })) + "</p>";
      } else if (officeTab === "bank") {
        html += "<p class='tip'>" + GE.esc(t("bankTip")) + "</p>";
        var debt = Math.ceil(state.debt), lim = L.loanLimit(state);
        if (debt > 0) {
          var late = state.day > state.loanDue;
          html += "<div class='debt-box" + (late ? " late" : "") + "'><b>" + GE.esc(t("debt", { v: GE.money(debt) })) + "</b><small>" + GE.esc(late ? t("debtLate") : t("debtDue", { d: state.loanDue, n: state.loanDue - state.day })) + "</small></div>";
          var r1 = Math.min(state.money, 100);
          html += "<div class='bank-row'>" +
            (r1 > 0 ? "<button type='button' class='ge-btn ge-btn-ghost' data-repay='" + r1 + "'>" + GE.esc(t("repay", { v: GE.money(r1) })) + "</button>" : "") +
            (state.money > 0 ? "<button type='button' class='ge-btn ge-btn-good' data-repay='" + Math.min(state.money, debt) + "'>" + GE.esc(state.money >= debt ? t("repayAll", { v: GE.money(debt) }) : t("repay", { v: GE.money(state.money) })) + "</button>" : "") + "</div>";
        } else html += "<div class='debt-box ok'><b>" + GE.esc(t("noDebt")) + "</b></div>";
        html += "<p class='soft'>" + GE.esc(t("limit", { v: GE.money(lim) })) + "</p><div class='bank-row'>";
        [100, 500, 1000, 2500].forEach(function (a) {
          if (a > lim) return;
          html += "<button type='button' class='ge-btn ge-btn-ghost' data-borrow='" + a + "'>" + GE.esc(t("borrow", { v: GE.money(a) })) + "<small>" + GE.esc(t("borrowOwe", { v: GE.money(Math.round(a * (1 + L.CFG.loanFee))) })) + "</small></button>";
        });
        html += "</div>";
      } else {
        html += "<p class='tip'>" + GE.esc(t("ledgerTip")) + "</p>" + ledgerTable(7, t("l7")) + ledgerTable(0, t("lAll"));
      }
      html += "</div>";
      body.innerHTML = html;
    }
    function contractRow(c, canTake) {
      var p = L.PORT_BY_ID[c.to], left = c.due - state.day, market = L.fairPrice(state, c.to, c.good) * c.qty;
      return "<div class='contract" + (c.status === "active" ? " active" : "") + "'><div class='ph'>" + GE.flag(p.code) + " " + goodIcon(c.good) + "</div><div><b>" + GE.esc(t("cLine", { qty: c.qty, good: goodName(c.good), port: portName(c.to) })) + "</b>" +
        "<small>" + GE.esc(t("cDue", { d: c.due, n: left })) + " · " + GE.esc(t("cMarket", { v: GE.money(market) })) + "</small></div>" +
        "<div class='cr'><b>" + GE.esc(GE.money(c.reward)) + "</b>" + (c.status === "offer" ? "<button type='button' class='ge-btn ge-btn-good ge-btn-sm' data-take='" + c.id + "'" + (canTake ? "" : " disabled") + ">" + t("cTake") + "</button>" : "") + "</div></div>";
    }
    function ledgerTable(days, title) {
      var sum = L.ledgerSummary(state, days);
      var inc = ["sales", "contracts", "treasure", "fishing", "quiz"], cost = ["purchases", "supplies", "fees", "tolls", "interest"], inv = ["upgrades", "ships"];
      var tot = function (keys) { return keys.reduce(function (a, k) { return a + (sum[k] || 0); }, 0); };
      var I = tot(inc), C = tot(cost), P = I + C, max = Math.max(1, I, -C);
      var bar = function (v, cls) { return "<span class='lbar " + cls + "'><i style='width:" + Math.round(Math.abs(v) / max * 100) + "%'></i></span>"; };
      var line = function (k) { return sum[k] ? "<div class='lrow'><span>" + t("k_" + k) + "</span><span class='num'>" + (sum[k] > 0 ? "+" : "−") + GE.num(Math.abs(sum[k])) + "</span></div>" : ""; };
      return "<div class='ledger'><h3>" + GE.esc(title) + "</h3>" +
        "<div class='lsum'><span>" + t("lIncome") + "</span>" + bar(I, "pos") + "<b class='num pos'>+" + GE.num(I) + "</b></div>" + inc.map(line).join("") +
        "<div class='lsum'><span>" + t("lCosts") + "</span>" + bar(C, "neg") + "<b class='num neg'>−" + GE.num(Math.abs(C)) + "</b></div>" + cost.map(line).join("") +
        "<div class='lsum total'><span>" + t("lProfit") + "</span><span></span><b class='num " + (P >= 0 ? "pos" : "neg") + "'>" + (P >= 0 ? "+" : "−") + GE.num(Math.abs(P)) + "</b></div>" +
        (tot(inv) ? "<div class='lsum'><span>" + t("lInvest") + "</span><span></span><b class='num'>" + GE.num(Math.abs(tot(inv))) + "</b></div>" : "") +
        (sum.loan || sum.repay ? "<div class='lrow soft'><span>" + t("lLoan") + "</span><span class='num'>+" + GE.num(sum.loan || 0) + " / −" + GE.num(Math.abs(sum.repay || 0)) + "</span></div>" : "") + "</div>";
    }
    fill();
    body.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      var r = null;
      if (b.hasAttribute("data-tab")) { officeTab = b.getAttribute("data-tab"); GE.sfx("tap"); fill(); return; }
      if (b.hasAttribute("data-take")) { r = act({ type: "take", contract: Number(b.getAttribute("data-take")) }); GE.sfx("event"); }
      if (b.hasAttribute("data-borrow")) {
        r = act({ type: "borrow", amount: Number(b.getAttribute("data-borrow")) });
        var be = r.events.filter(function (x) { return x.kind === "borrowed"; })[0];
        if (be) { GE.sfx("coin"); GE.toast(t("borrowed", { v: GE.money(be.amount), o: GE.money(be.amount + be.fee), d: be.due })); }
      }
      if (b.hasAttribute("data-repay")) {
        r = act({ type: "repay", amount: Number(b.getAttribute("data-repay")) });
        var re = r.events.filter(function (x) { return x.kind === "repaid"; })[0];
        if (re) { GE.sfx("sell"); GE.toast(t("repaid", { v: GE.money(re.amount) })); if (re.left === 0) kit("loan-repaid", GE.lang === "he" ? "החזרתי הלוואה" : "Loan repaid", "🏦"); }
      }
      if (r) { fill(); render(); handleSide(r.events); }
    });
    GE.modal({ icon: "🏢", title: t("officeTitle"), body: body, actions: [{ label: t("close"), kind: "ghost" }] });
  }

  /* ---------------- map ---------------- */
  var LAND = [
    [[-168,65],[-140,70],[-95,72],[-80,63],[-62,56],[-55,48],[-70,43],[-76,35],[-81,25],[-97,26],[-97,18],[-88,15],[-83,9],[-78,8],[-90,14],[-105,20],[-112,30],[-118,34],[-124,40],[-124,48],[-135,58],[-150,60],[-165,60]],
    [[-78,8],[-72,12],[-62,10],[-50,0],[-35,-5],[-35,-9],[-40,-22],[-48,-28],[-58,-38],[-65,-45],[-68,-55],[-74,-50],[-72,-30],[-71,-18],[-76,-14],[-81,-5],[-80,0]],
    [[-10,36],[-9,43],[-2,44],[-5,48],[0,50],[5,53],[8,57],[5,62],[15,69],[28,71],[45,68],[70,73],[100,77],[140,72],[180,68],[180,65],[160,60],[142,53],[140,46],[130,42],[127,35],[122,30],[120,23],[110,20],[106,10],[100,13],[103,1],[98,8],[98,16],[92,22],[88,22],[80,15],[77,8],[72,20],[67,25],[57,25],[56,27],[50,30],[48,30],[55,22],[52,17],[43,13],[40,20],[35,28],[34,31],[36,36],[27,37],[26,40],[22,37],[20,40],[15,38],[12,44],[8,44],[3,43],[-2,37]],
    [[-17,15],[-17,21],[-13,28],[-6,35],[10,37],[20,32],[32,31],[34,28],[43,12],[51,12],[40,-2],[40,-15],[35,-25],[27,-34],[18,-35],[12,-17],[13,-5],[9,4],[-5,5],[-13,8]],
    [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[140,-38],[132,-32],[116,-35]],
    [[-5,50],[1,51],[2,53],[-2,57],[-5,58],[-6,55],[-3,54],[-5,52]],
    [[130,31],[135,34],[140,36],[142,40],[140,42],[137,37],[132,34]],
    [[95,5],[106,-6],[104,-5],[98,2]], [[105,-6],[114,-8],[106,-7]], [[109,1],[116,7],[119,1],[116,-4],[110,-3]],
    [[44,-25],[50,-15],[49,-12],[43,-17]],
    [[-45,60],[-20,70],[-20,80],[-60,82],[-70,76],[-55,65]]
  ];
  var MAP = { lon0: -100, lon1: 165, lat0: 68, lat1: -46, k: 2 };
  function proj(lat, lon) { return { x: (lon - MAP.lon0) * MAP.k, y: (MAP.lat0 - lat) * MAP.k }; }
  function routeCtl(a, b) { return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 18 - Math.abs(a.x - b.x) * 0.06 }; }
  function bez(a, c, b, k) { var u = 1 - k; return { x: u * u * a.x + 2 * u * k * c.x + k * k * b.x, y: u * u * a.y + 2 * u * k * c.y + k * k * b.y }; }
  var SHIP_COL = { sloop: "#F4B63A", clipper: "#5BE3FF", brig: "#E8663D", galleon: "#C86FC9" };
  // where a ship is drawn at a (possibly fractional) day
  function shipPos(x, day) {
    if (!x.sea) { var p = L.PORT_BY_ID[x.port]; return { pt: proj(p.lat, p.lon), k: 1, angle: 0 }; }
    var A = L.PORT_BY_ID[x.sea.from], B = L.PORT_BY_ID[x.sea.to], a = proj(A.lat, A.lon), b = proj(B.lat, B.lon), c = routeCtl(a, b);
    var k = Math.max(0, Math.min(1, (day - x.sea.depart) / Math.max(1, x.sea.arrive - x.sea.depart)));
    var p1 = bez(a, c, b, k), p2 = bez(a, c, b, Math.min(1, k + 0.02));
    return { pt: p1, k: k, a: a, b: b, c: c, angle: Math.atan2(p2.y - p1.y, p2.x - p1.x) };
  }
  function mapSVG(opts) {
    opts = opts || {};
    var W = (MAP.lon1 - MAP.lon0) * MAP.k, H = (MAP.lat0 - MAP.lat1) * MAP.k, day = opts.day != null ? opts.day : state.day;
    var vb = "0 0 " + W + " " + H;
    if (opts.focus && opts.focus.length) {
      // zoom to the ports involved, with room around them and a friendly shape
      var xs = [], ys = [];
      opts.focus.forEach(function (pid) { var q = proj(L.PORT_BY_ID[pid].lat, L.PORT_BY_ID[pid].lon); xs.push(q.x); ys.push(q.y); });
      var x0 = Math.min.apply(null, xs) - 40, x1 = Math.max.apply(null, xs) + 40, y0 = Math.min.apply(null, ys) - 60, y1 = Math.max.apply(null, ys) + 40;
      var bw = Math.max(200, x1 - x0), bh = Math.max(150, y1 - y0), ratio = opts.ratio || 1.3;
      if (bw / bh < ratio) bw = bh * ratio; else bh = bw / ratio;
      bw = Math.min(W, bw); bh = Math.min(H, bh);
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var vx = Math.max(0, Math.min(W - bw, cx - bw / 2)), vy = Math.max(0, Math.min(H - bh, cy - bh / 2));
      vb = vx.toFixed(0) + " " + vy.toFixed(0) + " " + bw.toFixed(0) + " " + bh.toFixed(0);
    }
    var svg = "<svg viewBox='" + vb + "' role='img' aria-label='" + GE.esc(t("mapTitle")) + "'>" +
      "<defs><radialGradient id='seaG' cx='50%' cy='40%' r='75%'><stop offset='0' stop-color='#D8F1F7'/><stop offset='1' stop-color='#A9D9E8'/></radialGradient></defs>" +
      "<rect class='map-sea' width='" + W + "' height='" + H + "' rx='14' fill='url(#seaG)'/>";
    for (var gx = -90; gx <= 150; gx += 30) { var px = proj(0, gx).x; svg += "<line class='map-grid' x1='" + px + "' y1='0' x2='" + px + "' y2='" + H + "'/>"; }
    for (var gy = -30; gy <= 60; gy += 30) { var py = proj(gy, 0).y; svg += "<line class='map-grid' x1='0' y1='" + py + "' x2='" + W + "' y2='" + py + "'/>"; }
    svg += "<g class='map-waves'>";
    for (var w = 0; w < 14; w++) { var wx = (w * 97) % W, wy = 20 + (w * 53) % (H - 40); svg += "<path d='M" + wx + " " + wy + " q5 -4 10 0 t10 0' /> "; }
    svg += "</g>";
    LAND.forEach(function (poly) { svg += "<polygon class='map-land' points='" + poly.map(function (pt) { var q = proj(pt[1], pt[0]); return q.x.toFixed(1) + "," + q.y.toFixed(1); }).join(" ") + "'/>"; });
    // routes of ships at sea
    state.fleet.forEach(function (x) {
      if (!x.sea) return;
      var P = shipPos(x, day);
      svg += "<path class='map-route sea' d='M" + P.a.x + "," + P.a.y + " Q" + P.c.x + "," + P.c.y + " " + P.b.x + "," + P.b.y + "' stroke='" + SHIP_COL[x.type] + "'/>";
    });
    // planned route
    var cur = sh();
    if (opts.dest && cur.port) {
      var here = L.PORT_BY_ID[cur.port], a = proj(here.lat, here.lon), b = proj(L.PORT_BY_ID[opts.dest].lat, L.PORT_BY_ID[opts.dest].lon), c = routeCtl(a, b);
      svg += "<path class='map-route plan' d='M" + a.x + "," + a.y + " Q" + c.x + "," + c.y + " " + b.x + "," + b.y + "'/>";
    }
    L.PORTS.forEach(function (p) {
      var q = proj(p.lat, p.lon), isHere = p.id === cur.port, sel = p.id === opts.dest;
      var cls = "map-pin" + (!L.portOpen(state, p.id) ? " locked" : "") + (isHere ? " here" : "") + (sel ? " sel" : "");
      svg += "<circle class='" + cls + "' cx='" + q.x + "' cy='" + q.y + "' r='" + (isHere || sel ? 7 : 5) + "'/>";
      var lab = opts.focus ? opts.focus.indexOf(p.id) >= 0 : (isHere || sel || opts.labels);
      if (lab) svg += "<text class='map-label' text-anchor='middle' x='" + q.x + "' y='" + (q.y + 17) + "'>" + GE.esc(portName(p.id)) + "</text>";
    });
    // ships
    state.fleet.forEach(function (x) {
      var P = shipPos(x, day), flip = Math.cos(P.angle) < 0 ? -1 : 1;
      svg += "<g class='map-ship" + (x.id === state.active ? " active" : "") + "' data-ship='" + x.id + "' transform='translate(" + P.pt.x.toFixed(1) + "," + P.pt.y.toFixed(1) + ")'>" +
        (x.sea ? "<path class='wake' d='M" + (-14 * flip) + ",2 l" + (-10 * flip) + ",-3 M" + (-14 * flip) + ",4 l" + (-10 * flip) + ",3'/>" : "") +
        "<g transform='scale(" + flip + ",1)'><path d='M-9,0 L9,0 L6,5 L-6,5 Z' fill='#6E4220'/><path d='M0,-12 L0,0 L8,-2 Z' fill='#fff' stroke='" + SHIP_COL[x.type] + "' stroke-width='1.5'/><path d='M0,-10 L-6,-2 L0,-2 Z' fill='#FFF3DC'/></g>" +
        "<circle r='3' cy='-14' fill='" + SHIP_COL[x.type] + "'/></g>";
    });
    return svg + "</svg>";
  }
  function renderMap() { $("map").innerHTML = mapSVG({ dest: selectedDest, labels: false }); $("map-title").textContent = t("mapTitle"); }

  function renderDests() {
    var x = sh(), here = x.port;
    if (!here) return;
    var ports = L.PORTS.filter(function (p) { return p.id !== here; }).map(function (p) {
      return { p: p, days: L.voyageDays(state, here, p.id, x), open: L.portOpen(state, p.id) };
    }).sort(function (a, b) { return (b.open - a.open) || (a.days - b.days); });
    var html = "";
    ports.forEach(function (d) {
      var p = d.p, cost = L.voyageCost(state, p.id, x), afford = L.canAffordVoyage(state, p.id, x);
      var seen = state.seen[p.id], est = 0;
      if (seen) L.GOODS.forEach(function (g) { if (x.cargo[g.id]) est += x.cargo[g.id] * seen[g.id].s; });
      var news = state.news.filter(function (n) { return n.port === p.id; }).map(function (n) { return goodIcon(n.good) + (n.kind === "shortage" ? "⬆" : "⬇"); }).join(" ");
      var con = state.contracts.filter(function (c) { return c.status === "active" && c.to === p.id; }).length;
      var meta = d.open ? t("wants") + " " + p.wants.map(goodIcon).join(" ") + (p.makes.length ? " · " + t("makes") + " " + p.makes.map(goodIcon).join(" ") : "") : t("locked");
      html += "<button type='button' class='dest' data-dest='" + p.id + "' aria-pressed='" + (selectedDest === p.id) + "'" + (d.open && afford ? "" : " disabled") + ">" +
        "<span class='flag' aria-hidden='true'>" + GE.flag(p.code) + "</span>" +
        "<span><span class='dname'>" + GE.esc(portName(p.id)) + (con ? " 📜" : "") + "</span><br><span class='dmeta'>" + GE.esc(countryName(p.code)) + " · " + meta + (news ? " · 📰 " + news : "") + "</span>" +
        (est ? "<br><span class='dmeta est'>📦 ≈ " + GE.esc(GE.money(est)) + " (" + GE.esc(t("day", { n: seen.sugar.d })) + ")</span>" : "") + "</span>" +
        "<span class='dcost'>" + (d.days === 1 ? t("day1") : t("days", { n: d.days })) + "<small>" + t("supplies", { n: cost }) + "</small></span></button>";
    });
    $("dests").innerHTML = html;
    var sail = $("btn-sail");
    sail.disabled = !selectedDest;
    sail.textContent = selectedDest ? t("sailTo") + " " + portName(selectedDest) : t("pickDest");
    $("btn-back").textContent = t("back");
  }

  function showView(v) {
    $("view-port").hidden = v !== "port";
    $("view-map").hidden = v !== "map";
    $("bar-port").hidden = v !== "port";
    $("bar-map").hidden = v !== "map";
    window.scrollTo(0, 0);
    if (v === "map") { renderMap(); renderDests(); }
  }

  /* ---------------- voyages ---------------- */
  function sail() {
    if (!selectedDest || busy) return;
    var to = selectedDest, x = sh();
    var r = act({ type: "sail", to: to });
    var sailed = r.events.filter(function (e) { return e.kind === "sailed"; })[0];
    if (!sailed) { GE.sfx("whoops"); GE.toast(t("cantMoney")); return; }
    selectedDest = null;
    GE.sfx("sail");
    var other = state.fleet.filter(function (o) { return !o.sea; })[0];
    if (other) {
      // the rest of the fleet keeps trading; switch to the next ship in port
      act({ type: "select", ship: other.id });
      showView("port"); render();
      playEvents(r.events.filter(function (e) { return e.kind === "sailed" && e.crewTook; }));
      GE.toast(t("sentOff", { ship: shipName(x), port: portName(to), d: sailed.arrive, next: shipName(other) }), 4200);
      return;
    }
    runWait(r.events);
  }
  // Move time forward to the next arrival with a map animation, then show what happened.
  function runWait(prior) {
    if (busy) return;
    var d0 = state.day;
    var snap = JSON.parse(JSON.stringify(state.fleet)); // positions before landing
    var r = act({ type: "wait" });
    var d1 = state.day;
    busy = true;
    var ov = $("voyage"), mapBox = $("voyage-map");
    var target = r.events.filter(function (e) { return e.kind === "arrived" || e.kind === "pirates"; })[0];
    var tgtShip = target ? shipById(target.ship) : sh();
    $("voyage-label").textContent = tgtShip ? t("sailing", { port: portName((snap.filter(function (s) { return s.id === tgtShip.id; })[0] || {}).sea ? snap.filter(function (s) { return s.id === tgtShip.id; })[0].sea.to : tgtShip.port) }) : "";
    var saved = state.fleet; state.fleet = snap; // draw from the snapshot while animating
    var focus = [];
    snap.forEach(function (x) { if (x.sea) { focus.push(x.sea.from, x.sea.to); } });
    mapBox.innerHTML = mapSVG({ day: d0, labels: true, focus: focus, ratio: innerWidth < 600 ? 1.1 : 1.6 });
    state.fleet = saved;
    ov.hidden = false;
    $("voyage-skip").textContent = t("skip");
    var dur = GE.reducedMotion ? 250 : Math.min(3200, 900 + (d1 - d0) * 260), start = performance.now(), done = false;
    function draw(day) {
      snap.forEach(function (x) {
        var g = mapBox.querySelector("[data-ship='" + x.id + "']"); if (!g) return;
        var P = shipPos(x, day); g.setAttribute("transform", "translate(" + P.pt.x.toFixed(1) + "," + P.pt.y.toFixed(1) + ")");
      });
      $("voyage-day").textContent = "📅 " + t("sailingDay", { d: Math.min(d1, Math.max(d0, Math.floor(day))) });
    }
    function finish() { if (done) return; done = true; ov.hidden = true; busy = false; afterWait(prior.concat(r.events)); }
    $("voyage-skip").onclick = finish;
    (function frame(now) {
      if (done) return;
      var k = Math.min(1, (now - start) / dur);
      draw(d0 + (d1 - d0) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2));
      if (k < 1) requestAnimationFrame(frame); else setTimeout(finish, 250);
    })(start);
  }
  function afterWait(events) {
    var arr = events.filter(function (e) { return e.kind === "arrived"; });
    if (arr.length) act({ type: "select", ship: arr[0].ship });
    showView("port"); render();
    playEvents(events.slice());
  }

  function shipPrefix(id) { var x = shipById(id); return state.fleet.length > 1 && x ? "🚢 " + shipName(x) + ": " : ""; }
  // Show voyage and world events one after another.
  function playEvents(queue) {
    var e = queue.shift();
    if (!e) return;
    var next = function () { playEvents(queue); };
    switch (e.kind) {
      case "sailed":
        if (e.crewTook) {
          var list = Object.keys(e.crewTook).map(function (g) { return e.crewTook[g] + " " + goodIcon(g); }).join(", ");
          GE.modal({ icon: "🧑‍🍳", title: t("ship"), body: "<p>" + GE.esc(t("crewTook", { list: list })) + "</p>", actions: [{ label: t("ok") }], onClose: next });
        } else next();
        return;
      case "storm":
        GE.sfx("whoops");
        var body = e.good == null ? t("stormEmpty") : e.lost === 0 ? t("stormSafe") : t("stormLost", { n: e.lost, good: goodIcon(e.good) + " " + goodName(e.good) });
        GE.modal({ icon: "⛈️", title: t("storm"), body: "<p class='event-big'>" + GE.esc(shipPrefix(e.ship) + body) + "</p>", actions: [{ label: t("onward") }], onClose: next });
        return;
      case "treasure":
        GE.sfx("coin", { streak: 4 });
        GE.modal({ icon: "🏝️", title: t("treasure"), body: "<p class='event-big'>" + GE.esc(shipPrefix(e.ship) + t("treasureBody", { n: GE.money(e.got) })) + "</p>",
          actions: [{ label: t("ok") }], onClose: function () { GE.coinBurst($("shipcard"), $("wallet"), 8); next(); } });
        return;
      case "dolphins":
        GE.sfx("event");
        var code = L.PORT_BY_ID[e.port].code;
        GE.modal({ icon: "🐬", title: t("dolphins"), body: "<p>" + GE.esc(t("dolphinsBody", { country: countryName(code) })) + "</p><p class='event-big'>💡 " + GE.esc(countryFact(code)) + "</p>", actions: [{ label: t("ok") }], onClose: next });
        return;
      case "tailwind":
        GE.sfx("event");
        GE.modal({ icon: "🌬️", title: t("tailwind"), body: "<p class='event-big'>" + GE.esc(shipPrefix(e.ship) + t("tailwindBody", { n: GE.money(e.got) })) + "</p>", actions: [{ label: t("ok") }], onClose: next });
        return;
      case "pirates":
        GE.sfx("splash");
        var ps = shipById(e.ship);
        GE.modal({
          icon: "🏴‍☠️", title: t("pirates"), dismissable: false,
          body: "<div class='ya'>" + shipSVG(ps.type, L.cargoCount(state, ps) / L.capacity(state, ps), cargoColors(ps)) + "</div><p class='event-big'>" + GE.esc(t("piratesBody", { ship: shipName(ps), toll: GE.money(e.toll) })) + "</p>",
          actions: [
            { label: GE.esc(t("flee", { p: Math.round(e.flee * 100) })), kind: "primary", id: "pirate-flee", onClick: function () { resolvePirates("flee", queue); } },
            { label: GE.esc(t("fight", { p: Math.round(e.fight * 100), loot: GE.money(e.loot) })), kind: "warm", id: "pirate-fight", onClick: function () { resolvePirates("fight", queue); } },
            { label: GE.esc(t("pay", { toll: GE.money(e.toll) })), kind: "ghost", id: "pirate-pay", onClick: function () { resolvePirates("pay", queue); } }
          ]
        });
        return;
      case "arrived":
        GE.sfx("event");
        if (e.first) GE.float($("port-name"), t("firstVisit"), "info");
        if (state.fleet.length > 1) GE.toast(t("arrivedToast", { ship: shipName(shipById(e.ship)), port: portName(e.port) }));
        next();
        return;
      case "news":
        GE.toast(t("newsToast", { text: newsText(e.news) }), 3200);
        next();
        return;
      case "contractExpired":
        GE.toast(t("contractExpired", { qty: e.contract.qty, good: goodIcon(e.contract.good), port: portName(e.contract.to) }), 3200);
        next();
        return;
      case "lateFee":
        GE.sfx("whoops");
        GE.modal({ icon: "⏰", title: t("lateFee"), body: "<p class='event-big'>" + GE.esc(t("lateFeeBody", { v: GE.money(e.amount), d: GE.money(Math.ceil(e.debt)) })) + "</p>", actions: [{ label: t("ok") }], onClose: next });
        return;
      case "collected":
        GE.modal({ icon: "🏦", title: t("collected"), body: "<p class='event-big'>" + GE.esc(t("collectedBody", { v: GE.money(e.amount), d: GE.money(e.left) })) + "</p>", actions: [{ label: t("ok") }], onClose: next });
        return;
      case "milestone":
        showMilestone(e, next);
        return;
      default:
        next();
    }
  }
  function resolvePirates(choice, queue) {
    var r = act({ type: "pirates", choice: choice });
    var e = r.events[0], msg, icon;
    if (e.kind === "fled") { msg = t("fled"); icon = "💨"; GE.sfx("sail"); }
    else if (e.kind === "caught") { msg = t("caught", { n: GE.money(e.lost) }); icon = "🏴‍☠️"; GE.sfx("whoops"); }
    else if (e.kind === "fightWon") { msg = t("fightWon", { n: GE.money(e.got) }); icon = "🎉"; GE.sfx("win"); }
    else if (e.kind === "fightLost") { msg = t("fightLost", { n: GE.money(e.lost) }); icon = "💦"; GE.sfx("whoops"); }
    else { msg = t("paidToll", { n: GE.money(e.lost) }); icon = "👋"; GE.sfx("tap"); }
    var arr = r.events.filter(function (x) { return x.kind === "arrived"; })[0];
    if (arr) act({ type: "select", ship: arr.ship });
    render();
    setTimeout(function () {
      GE.modal({ icon: icon, title: t("pirates"), body: "<p class='event-big'>" + GE.esc(msg) + "</p>", actions: [{ label: t("onward") }],
        onClose: function () { playEvents(r.events.slice(1).concat(queue)); } });
    }, 0);
  }
  function showMilestone(e, next) {
    var m = L.MILESTONES[e.index];
    GE.sfx("win"); GE.confetti();
    kit("rank-" + e.index, L10(m.name), m.icon);
    if (e.final) GE.modal({ icon: "👑", title: t("win"), body: "<p class='event-big'>" + GE.esc(t("winBody", { v: GE.money(L.netWorth(state)) })) + "</p>", actions: [{ label: t("keepPlaying") }], onClose: next });
    else GE.modal({ icon: m.icon, title: t("milestone"), body: "<p class='event-big'>" + GE.esc(t("milestoneBody", { name: L10(m.name), icon: m.icon })) + "</p>", actions: [{ label: t("ok") }], onClose: next });
  }
  // events that happen as a side effect of any action (milestones, news, bank)
  function handleSide(events) {
    playEvents(events.filter(function (e) { return ["milestone", "news", "contractExpired", "lateFee", "collected"].indexOf(e.kind) >= 0 || (e.kind === "arrived") || e.kind === "pirates" || e.kind === "storm" || e.kind === "treasure"; }));
  }
  function showTutorial() { GE.modal({ icon: "🏴‍☠️", title: t("tutTitle"), body: t("tutBody"), actions: [{ label: t("tutGo") }] }); }

  /* ---------------- wiring ---------------- */
  function render() {
    renderHud();
    renderPort();
    if (!$("view-map").hidden) { renderMap(); renderDests(); }
  }
  $("goods").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.hasAttribute("data-buy")) onBuy(b.getAttribute("data-buy"), b);
    else if (b.hasAttribute("data-sell")) onSell(b.getAttribute("data-sell"), b);
  });
  $("harbor").addEventListener("click", function (e) { var b = e.target.closest("[data-quiz]"); if (b) onQuiz(b.getAttribute("data-quiz")); });
  $("deliver").addEventListener("click", function (e) { var b = e.target.closest("[data-deliver]"); if (b) onDeliver(b.getAttribute("data-deliver")); });
  $("fleet").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.id === "btn-yard") { GE.sfx("tap"); openYard(); return; }
    var id = b.getAttribute("data-ship");
    if (id && id !== state.active) { GE.sfx("tap"); act({ type: "select", ship: id }); render(); }
  });
  $("seabox").addEventListener("click", function (e) { if (e.target.closest("#btn-ff")) { GE.sfx("tap"); runWait([]); } });
  $("qty-group").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var v = b.getAttribute("data-qty");
    qtyMode = v === "max" ? "max" : parseInt(v, 10);
    GE.save("pirate-trader-qty", qtyMode); GE.sfx("tap"); renderMarket();
  });
  $("btn-wait").addEventListener("click", onWait);
  $("btn-office").addEventListener("click", function () { GE.sfx("tap"); openOffice(); });
  $("btn-ship").addEventListener("click", function () { GE.sfx("tap"); openShip(); });
  $("btn-map").addEventListener("click", function () { GE.sfx("tap"); selectedDest = null; showView("map"); });
  $("btn-back").addEventListener("click", function () { GE.sfx("tap"); showView("port"); });
  $("btn-sail").addEventListener("click", sail);
  $("dests").addEventListener("click", function (e) {
    var b = e.target.closest("[data-dest]"); if (!b || b.disabled) return;
    GE.sfx("tap"); selectedDest = b.getAttribute("data-dest"); renderMap(); renderDests();
  });
  $("btn-sound").addEventListener("click", function () { GE.toggleMute(); renderHud(); GE.sfx("tap"); });
  $("btn-lang").addEventListener("click", function () { GE.setLang(GE.lang === "he" ? "en" : "he"); });
  GE.onLang(function () { render(); });

  render();
  if (state.pending && state.pending.type === "pirates") {
    var pp = shipById(state.pending.ship);
    playEvents([{ kind: "pirates", ship: pp.id, toll: state.pending.toll, loot: state.pending.loot, flee: L.fleeChance(state, pp), fight: L.fightChance(state, pp) }]);
  } else if (fresh) showTutorial();
  if (!GE.storageOK) setTimeout(function () { GE.toast(t("noSave"), 3500); }, 600);
  save();
  GE.registerSW("sw.js");

  // Test hook (read-only snapshot) used by tests/e2e.js.
  window.__pirate = { get state() { return JSON.parse(JSON.stringify(state)); } };
})();
