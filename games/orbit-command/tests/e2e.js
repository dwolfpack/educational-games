// Plays Orbit Command in a real browser at phone and desktop sizes.
// Run from the repo root: NODE_PATH=$(npm root -g) node games/orbit-command/tests/e2e.js [screenshotDir]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../../..");
const shots = process.argv[2] || path.join(__dirname, "screens");
fs.mkdirSync(shots, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); res.end(d);
  });
}).listen(0);
const url = `http://localhost:${server.address().port}/games/orbit-command/`;
let pass = 0, fail = 0;
let errors = [];
const exact = (t) => new RegExp("^\\s*" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
const check = (c, m) => { if (c) pass++; else { fail++; console.log("✗ " + m); } };

async function answer(page) {
  const info = await page.evaluate(() => {
    const prompt = (document.querySelector(".prompt, .arcade-q") || {}).textContent;
    let found = null;
    for (const m of OC.MISSIONS) m.questions.forEach((q) => { if (q.q === prompt) found = q; });
    return { q: found, arcade: !!document.querySelector(".arcade") };
  });
  const q = info.q;
  if (info.arcade) {
    const labels = await page.$$eval(".lanes button", (bs) => bs.map((b) => b.getAttribute("aria-label").replace("נתיב: ", "")));
    const want = q.type === "tf" ? (q.answer ? "נכון" : "לא נכון") : q.options[0];
    await page.keyboard.press(String(labels.indexOf(want) + 1));
    try { await page.waitForSelector(".feedback", { timeout: 25000 }); }
    catch (e) { console.log("arcade stuck on:", q.q, "| lanes:", labels.join(" / "), "| wanted:", want, "| errors:", errors.join(" ; ")); throw e; }
  } else if (q.type === "mcq") {
    await page.locator(".opt", { hasText: exact(q.options[0]) }).first().click();
  } else if (q.type === "tf") {
    await page.locator(".opt").nth(q.answer ? 0 : 1).click();
  } else if (q.type === "order") {
    for (const it of q.items) await page.locator(".pool .chip", { hasText: exact(it) }).first().click();
    await page.click("text=בדיקה");
  } else if (q.type === "sort") {
    for (let k = 0; k < q.items.length; k++) {
      const t = await page.textContent(".sort-item");
      const it = q.items.find((x) => x[0] === t);
      await page.locator(".bin").nth(it[1]).click();
    }
  } else if (q.type === "match") {
    for (const [l, r] of q.pairs) {
      await page.locator(".match .col").nth(0).locator(".chip").filter({ hasText: exact(l) }).first().click();
      await page.locator(".match .col").nth(1).locator(".chip").filter({ hasText: exact(r) }).first().click();
    }
  }
  await page.waitForSelector(".feedback");
  return page.$eval(".feedback", (f) => f.classList.contains("good"));
}

(async () => {
  const browser = await chromium.launch();
  for (const vp of [{ name: "phone", width: 375, height: 760 }, { name: "desktop", width: 1280, height: 860 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, hasTouch: vp.name === "phone" });
    const page = await ctx.newPage();
    errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForSelector(".missions");
    await page.waitForTimeout(600);
    check(await page.isVisible(".orrery"), vp.name + ": solar-system map shows");
    check((await page.$$(".orrery-btn")).length === 6, vp.name + ": six planets on the map");
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    check(!(await overflow()), vp.name + ": home has no sideways scroll");
    check((await page.$$(".mission")).length === 6, vp.name + ": six missions listed");
    await page.screenshot({ path: `${shots}/${vp.name}-1-home.png` });

    const missions = vp.name === "phone" ? [0, 4, 5] : [0, 1, 2, 3, 4, 5];
    for (const mi of missions) {
      await page.goto(url); await page.waitForSelector(".missions");
      await page.locator(".mission").nth(mi).click();
      await page.click("text=יוצאים לדרך");
      for (let n = 0; ; n++) {
        const good = await answer(page);
        check(good, `${vp.name}: mission ${mi + 1} q${n + 1} graded correct`);
        if (n === 1 && mi === 4) await page.screenshot({ path: `${shots}/${vp.name}-2-question.png` });
        check(!(await overflow()), `${vp.name}: no sideways scroll in mission ${mi + 1}`);
        const label = await page.textContent(".btn.primary.wide");
        await page.click(".btn.primary.wide");
        if (label.includes("לסיכום")) break;
        if (mi === 5 && n === 0) { await page.waitForTimeout(2500); await page.screenshot({ path: `${shots}/${vp.name}-3-arcade.png` }); }
      }
      await page.waitForSelector(".medal");
      check(await page.$eval(".medal", (m) => m.classList.contains("gold")), `${vp.name}: mission ${mi + 1} earns gold`);
      if (mi === 0) await page.screenshot({ path: `${shots}/${vp.name}-4-result.png` });
    }

    // A wrong answer is explained and lands in review
    await page.goto(url); await page.waitForSelector(".missions");
    await page.locator(".mission").nth(1).click(); await page.click("text=יוצאים לדרך");
    const items = await page.evaluate(() => OC.mission("structure").questions[0].items);
    for (const it of items.slice().reverse()) await page.locator(".pool .chip", { hasText: exact(it) }).first().click();
    await page.click("text=בדיקה");
    check(await page.$eval(".feedback", (f) => f.classList.contains("bad")), vp.name + ": wrong order is marked wrong");
    check((await page.textContent(".feedback")).length > 40, vp.name + ": wrong answer shows an explanation");
    await page.goto(url); await page.waitForSelector(".missions");
    check(await page.isVisible("text=חזרה על טעויות"), vp.name + ": review tile appears after a mistake");

    // Mock exam, all correct
    await page.click("text=מבחן מרכז הבקרה");
    for (let k = 0; k < 20; k++) {
      await page.waitForSelector(".opt:not([disabled])");
      const q = await page.evaluate(() => { const p = document.querySelector(".prompt").textContent; for (const m of OC.MISSIONS) for (const q of m.questions) if (q.q === p) return q; });
      if (q.type === "tf") await page.locator(".opt").nth(q.answer ? 0 : 1).click();
      else await page.locator(".opt", { hasText: exact(q.options[0]) }).first().click();
      await page.waitForTimeout(330);
    }
    await page.waitForSelector(".big-patch");
    check((await page.textContent("h2")).startsWith("100%"), vp.name + ": perfect exam scores 100%");
    await page.screenshot({ path: `${shots}/${vp.name}-5-exam.png`, fullPage: true });
    await page.click("#hud-rank"); await page.waitForSelector(".ach");
    const unlocked = await page.$$eval(".ach div:not(.locked)", (d) => d.length);
    check(unlocked >= 6, `${vp.name}: awards page shows unlocked badges (${unlocked})`);
    await page.screenshot({ path: `${shots}/${vp.name}-6-awards.png`, fullPage: true });
    check(errors.length === 0, vp.name + ": no page errors " + errors.join(" | "));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(fail ? `${fail} failed, ${pass} passed` : `All ${pass} e2e checks passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
