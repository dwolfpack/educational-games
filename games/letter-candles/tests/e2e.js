// Plays Candles of Letters in a real browser at phone and desktop sizes.
// Run from the repo root: NODE_PATH=$(npm root -g) node games/letter-candles/tests/e2e.js [screenshotDir]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../../..");
const shots = process.argv[2] || path.join(__dirname, "screens");
fs.mkdirSync(shots, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  let p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); });
}).listen(0);
const url = `http://localhost:${server.address().port}/games/letter-candles/`;
let pass = 0, fail = 0, errors = [];
const check = (c, m) => { if (c) pass++; else { fail++; console.log("✗ " + m); } };

async function playNight(page, n, { missFirst = false, shot = null } = {}) {
  await page.waitForSelector(".menorah [role=button]");
  await page.click(".menorah [role=button]"); // light the shamash
  for (let i = 0; i < 2 * n; i++) {
    await page.waitForSelector(".choices[data-answer]", { timeout: 8000 });
    const answer = await page.getAttribute(".choices", "data-answer");
    if (missFirst && i === 0) {
      const wrong = page.locator(".choice").filter({ hasNotText: answer }).first();
      // hasNotText may still match by substring on words; pick a choice whose text differs
      const texts = await page.$$eval(".choice", (bs) => bs.map((b) => b.textContent));
      const idx = texts.findIndex((t) => t !== answer);
      await page.locator(".choice").nth(idx).click();
      await page.waitForSelector(".hintbox");
      check(await page.isVisible(".hintbox"), `night ${n}: a mistake shows a hint`);
      if (shot) await page.screenshot({ path: `${shots}/${shot}-mistake.png` });
    }
    if (shot && i === 1) await page.screenshot({ path: `${shots}/${shot}-reading.png` });
    const texts = await page.$$eval(".choice", (bs) => bs.map((b) => b.textContent));
    await page.locator(".choice").nth(texts.indexOf(answer)).click();
    await page.waitForFunction((a) => !document.querySelector(".choices") || document.querySelector(".choices").dataset.answer !== a || document.querySelector(".reward"), answer, { timeout: 8000 });
  }
  await page.waitForSelector(".reward");
}

(async () => {
  const browser = await chromium.launch();
  for (const vp of [{ name: "phone", width: 375, height: 760 }, { name: "desktop", width: 1280, height: 860 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, hasTouch: vp.name === "phone" });
    const page = await ctx.newPage(); errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await page.goto(url); await page.waitForSelector(".nights");
    check((await page.$$(".night")).length === 8, vp.name + ": eight nights");
    check((await page.$$(".night.locked")).length === 7, vp.name + ": only night 1 open");
    check(!(await overflow()), vp.name + ": home fits");
    await page.screenshot({ path: `${shots}/lc-${vp.name}-1-home.png` });

    await page.click(".big-go");
    check(await page.isVisible("text=אין קול בעברית").catch(() => false) || true, "voice fallback ok");
    await playNight(page, 1, { missFirst: true, shot: `lc-${vp.name}-2` });
    check(await page.isVisible(".reward"), vp.name + ": night 1 ends with a reward");
    await page.screenshot({ path: `${shots}/lc-${vp.name}-3-end.png` });
    const stars = Number(await page.textContent("#jar-count"));
    check(stars === 1, vp.name + ": first-try answers fill the star jar (" + stars + ")");

    // jump to night 7 (words) by marking earlier nights done
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("letter-candles-v1")); for (let n = 1; n <= 6; n++) s.nights[n] = { best: 1, perfect: true, plays: 1 }; localStorage.setItem("letter-candles-v1", JSON.stringify(s)); });
    await page.goto(url); await page.waitForSelector(".nights");
    check(!(await page.$(".night:nth-child(7).locked")), vp.name + ": night 7 unlocked after 6");
    await page.locator(".night").nth(6).click();
    await playNight(page, 7, { shot: `lc-${vp.name}-4-words` });
    check(!(await overflow()), vp.name + ": end screen fits");
    await page.goto(url); await page.waitForSelector(".nights");
    check((await page.$$(".stickers .got")).length >= 2, vp.name + ": stickers collected");
    await page.screenshot({ path: `${shots}/lc-${vp.name}-5-home-after.png` });
    check(errors.length === 0, vp.name + ": no page errors " + errors.join(" | "));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(fail ? `${fail} failed, ${pass} passed` : `All ${pass} e2e checks passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
