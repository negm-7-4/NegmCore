/**
 * Renders a cover page to PNG at 1x and 2x.
 *
 *   node marketing/kit/render.cjs marketing/covers/<name>/cover.html
 *
 * The page declares its own canvas: <body data-width="1600" data-height="1200">.
 * It must set document.documentElement.dataset.ready = "true" once fonts and
 * images have loaded; the renderer waits for that before capturing.
 * Output lands next to the page in output/<folder-name>-<w>x<h>[@2x].png.
 */
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function main() {
  const page = path.resolve(process.argv[2] || "cover.html");
  const dir = path.dirname(page);
  const outDir = path.join(dir, "output");
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
  });
  try {
    for (const scale of [2, 1]) {
      const probe = await browser.newPage();
      await probe.goto(pathToFileURL(page).href);
      const size = await probe.evaluate(() => ({
        width: Number(document.body.dataset.width),
        height: Number(document.body.dataset.height),
      }));
      await probe.close();

      const tab = await browser.newPage({ viewport: size, deviceScaleFactor: scale });
      await tab.goto(pathToFileURL(page).href);
      await tab.waitForFunction(() => document.documentElement.dataset.ready === "true", null, {
        timeout: 60_000,
      });
      const name = `${path.basename(dir)}-${size.width}x${size.height}${scale === 2 ? "@2x" : ""}.png`;
      await tab.screenshot({ path: path.join(outDir, name), clip: { x: 0, y: 0, ...size } });
      console.log(`  ✓ ${path.relative(process.cwd(), path.join(outDir, name))}`);
      await tab.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
