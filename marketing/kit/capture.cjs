/**
 * Captures the screens a cover is built from.
 *
 *   node marketing/kit/capture.cjs marketing/covers/<name>/shots.json
 *
 * shots.json:
 *   {
 *     "baseUrl": "http://localhost:3000",
 *     "outDir": "screens",                  // relative to shots.json
 *     "shots": [{
 *       "name": "hero-desktop",             // → screens/hero-desktop.jpg
 *       "path": "/",                        // appended to baseUrl
 *       "viewport": [1440, 900],
 *       "scale": 1,                         // deviceScaleFactor
 *       "mobile": false,
 *       "colorScheme": "light",             // optional: light | dark
 *       "scrollTo": "#benefits",            // optional: selector or pixel offset
 *       "fullPage": false,                  // optional
 *       "waitMs": 2500,                     // settle time after load / scroll
 *       "waitForText": "Start Workout",     // optional: hold until visible exact text
 *       "hide": [".toast"],                 // optional: selectors hidden before capture
 *       "run": "window.app.goTo('pricing')" // optional: JS expression awaited in the page
 *     }]                                    //   (e.g. a site's own seek/QA hook)
 *   }
 *
 * WebGL is forced onto SwiftShader so 3D sections render the same on a
 * GPU-less box as on a laptop. PLAYWRIGHT_CHROMIUM_PATH picks a specific
 * Chromium binary. Output is JPEG q88: the cover downsamples every screen,
 * so PNG would only add weight.
 */
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

async function capture(browser, base, outDir, shot) {
  const [width, height] = shot.viewport;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: shot.scale ?? 1,
    isMobile: !!shot.mobile,
    hasTouch: !!shot.mobile,
    colorScheme: shot.colorScheme,
  });
  const page = await context.newPage();
  await page.goto(base + (shot.path || "/"), { waitUntil: "load", timeout: 90_000 });
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  if (shot.hide?.length) {
    await page.addStyleTag({ content: `${shot.hide.join(",")}{display:none!important}` });
  }
  await page.waitForTimeout(shot.bootMs ?? 2500);

  if (shot.scrollTo !== undefined) {
    const ok = await page.evaluate((target) => {
      const y =
        typeof target === "number"
          ? target
          : (() => {
              const el = document.querySelector(target);
              return el ? el.getBoundingClientRect().top + window.scrollY : null;
            })();
      if (y === null) return false;
      window.scrollTo(0, y);
      return true;
    }, shot.scrollTo);
    if (!ok) console.warn(`  ! ${shot.name}: ${shot.scrollTo} not found`);
  }
  if (shot.run) await page.evaluate(shot.run);
  await page.waitForTimeout(shot.waitMs ?? 2500);

  if (shot.waitForText) {
    await page.waitForFunction(
      (text) =>
        [...document.querySelectorAll("body *")].some((el) => {
          if (el.textContent.trim() !== text) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
        }),
      shot.waitForText,
      { timeout: 30_000, polling: 100 },
    );
  }

  const file = path.join(outDir, `${shot.name}.jpg`);
  await page.screenshot({ path: file, type: "jpeg", quality: 88, fullPage: !!shot.fullPage });
  console.log(`  ✓ ${shot.name}`);
  await context.close();
}

async function main() {
  const configPath = path.resolve(process.argv[2] || "shots.json");
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const outDir = path.resolve(path.dirname(configPath), config.outDir || "screens");
  fs.mkdirSync(outDir, { recursive: true });
  const only = process.argv.slice(3);

  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const shot of config.shots) {
      if (only.length && !only.includes(shot.name)) continue;
      await capture(browser, config.baseUrl.replace(/\/$/, ""), outDir, shot);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
