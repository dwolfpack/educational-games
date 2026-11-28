// Site-wide test: players, PIN login, hub, map, shared dock in every game, awards, trophies.
// Run from the repo root after building the two Vite apps:
//   NODE_PATH=$(npm root -g) node kit/tests/e2e.js [screenshotDir]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../..");
const shots = process.argv[2] || path.join(__dirname, "screens");
fs.mkdirSync(shots, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg" };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split("?")[0]);
  // the Vite apps are served from their build output, like the Pages deploy does
  u = u.replace(/^\/(geo-game-il|word-islands)\//, "/$1/dist/");
  let p = path.join(root, u);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); });
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
let pass = 0, fail = 0;
const check = (c, m) => { if (c) pass++; else { fail++; console.log("✗ " + m); } };

const PAGES = ["geo-kids/", "geo-game-il/", "word-islands/", "math-kingdom/", "games/", "games/pirate-trader/", "games/merchant-caravan/", "games/lemonade-empire/", "games/island-shop/", "games/kids-market/", "games/sky-rescue/", "games/orbit-command/", "games/letter-candles/", "workshop/flag-hop/"];

(async () => {
  const browser = await chromium.launch();
  for (const vp of [{ name: "phone", width: 375, height: 760 }, { name: "desktop", width: 1280, height: 860 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, hasTouch: vp.name === "phone" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(page.url().replace(base, "/") + ": " + e.message));
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

    // 1. hub, nobody logged in
    await page.goto(base); await page.waitForSelector("#welcome:not([hidden])");
    check((await page.$$(".island")).length === 7, vp.name + ": seven islands on the map");
    check((await page.$$("a.card")).length >= 12, vp.name + ": every game listed");
    check(!(await overflow()), vp.name + ": hub fits the screen");
    await page.screenshot({ path: `${shots}/${vp.name}-1-welcome.png`, fullPage: false });

    // 2. register a player with grade 8 and a PIN
    await page.click(".player.add");
    await page.waitForSelector("#ek-name");
    await page.fill("#ek-name", "Tester");
    await page.selectOption("#ek-grade", "8");
    await page.fill("#ek-pin", "1234");
    await page.screenshot({ path: `${shots}/${vp.name}-2-register.png` });
    await page.click(".ek-btn.go");
    await page.waitForSelector("#welcome[hidden]", { state: "attached" });
    check((await page.textContent("#me")).includes("Tester"), vp.name + ": hub greets the new player");
    check(await page.isVisible("#for-you"), vp.name + ": picks for grade 8 shown");
    check((await page.textContent("#for-you-grid")).includes("פיקוד המסלול"), vp.name + ": Orbit Command picked for grade 8");
    check(!(await page.textContent("#for-you-grid")).includes("נרות האותיות"), vp.name + ": first-grade game not picked for grade 8");
    check(await page.isVisible("#week"), vp.name + ": weekly stats shown");
    await page.screenshot({ path: `${shots}/${vp.name}-3-hub.png`, fullPage: true });

    // 3. every game loads with the dock, and its home button leads to the main menu
    for (const p of PAGES) {
      await page.goto(base + p);
      await page.waitForSelector("#ek-tab", { timeout: 15000 });
      const href = await page.$eval("#ek-home", (a) => a.href);
      check(href === base, `${vp.name}: ${p} home button → main menu (${href})`);
      check(!(await overflow()), `${vp.name}: ${p} dock causes no sideways scroll`);
    }
    // open the dock, use the home button
    await page.goto(base + "games/pirate-trader/"); await page.waitForSelector("#ek-tab");
    await page.click("#ek-tab");
    check(await page.isVisible("#ek-home"), vp.name + ": tab opens the dock");
    await page.screenshot({ path: `${shots}/${vp.name}-4-game-dock.png` });
    await page.click("#ek-read");
    check((await page.getAttribute("#ek-read", "aria-pressed")) === "true", vp.name + ": read-aloud mode turns on");
    await page.click("#ek-read");
    await page.click("#ek-home");
    await page.waitForSelector("#map");
    check(page.url() === base, vp.name + ": home button returns to the main menu");

    // 4. an award shows a toast and lands in the trophy room
    await page.goto(base + "games/orbit-command/"); await page.waitForSelector("#ek-tab");
    await page.evaluate(() => EduKit.award({ game: "orbit-command", id: "test", title: "פרס בדיקה", icon: "🏆" }));
    check(await page.isVisible(".ek-award"), vp.name + ": award toast appears");
    await page.goto(base + "trophies/"); await page.waitForSelector(".stats .stat");
    check((await page.$$(".trophy")).length >= 1, vp.name + ": trophy room shows the award");
    await page.screenshot({ path: `${shots}/${vp.name}-5-trophies.png`, fullPage: true });

    // 5. logout, then the PIN protects the player
    await page.goto(base); await page.waitForSelector("#me");
    await page.evaluate(() => EduKit.logout());
    await page.waitForSelector("#welcome:not([hidden])");
    await page.click(".player:not(.add)");
    await page.waitForSelector(".ek-pad");
    for (const k of "0000") await page.click(`.ek-pad button:text-is("${k}")`);
    check(await page.evaluate(() => !EduKit.player()), vp.name + ": wrong PIN is refused");
    for (const k of "1234") await page.click(`.ek-pad button:text-is("${k}")`);
    await page.waitForSelector("#welcome[hidden]", { state: "attached" });
    check(await page.evaluate(() => EduKit.player() && EduKit.player().name === "Tester"), vp.name + ": right PIN logs in");

    check(errors.length === 0, vp.name + ": no page errors\n  " + errors.join("\n  "));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(fail ? `${fail} failed, ${pass} passed` : `All ${pass} site checks passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
