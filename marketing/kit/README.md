# Cover kit — real screenshots → isometric screens grid

Build Dribbble / Behance covers from the product's own screens, as HTML, rendered with
Playwright. Recipe and design rules: NEOM repo → `docs/design/isometric-screens-grid-recipe.md`
(variant B = a board of iPhone 13 / 14 phones).

```
marketing/
  kit/
    capture.cjs     screenshots a running site from a shots.json
    render.cjs      renders cover.html → output/<folder>-<w>x<h>.png and @2x.png
    isometric.css   rotated board, cards, iPhone 13/14 frame (no colours of its own)
    isometric.js    buildBoard({ columns }) — fills the board from data
  covers/<name>/
    shots.json      what to capture (desktop + mobile, light + dark)
    screens/        captured JPEGs
    fonts/          the brand's webfonts + licence (renders never depend on system fonts)
    cover.html      brand tokens + board data
    output/         rendered PNGs
```

## Requirements

- Node 18+ and Playwright: `npm i -D playwright` (or a global install).
- A Chromium: `npx playwright install chromium`, or point at an existing binary with
  `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chromium`.
- Scripts are CommonJS (`.cjs`) so they run from any folder, inside or outside a package
  with `"type": "module"`.

## Make a cover

1. Serve the product locally (`npm run build && npm run start` / `vite preview`).
2. Write `covers/<name>/shots.json` (fields are documented at the top of `capture.cjs`), then
   `node marketing/kit/capture.cjs marketing/covers/<name>/shots.json [shot names…]`.
   - 3D / WebGL pages are forced onto SwiftShader, so they render on a machine without a GPU.
   - Sites with smooth scrolling (Lenis, Locomotive) ignore `window.scrollTo`: drive them with
     `run` and the site's own hook, e.g. a QA seek function.
   - Reveal-on-scroll content is blank in `fullPage` captures. Capture viewports instead.
3. Copy an existing `cover.html`, set the brand tokens on `:root`, and lay out the columns.
4. `node marketing/kit/render.cjs marketing/covers/<name>/cover.html`.

## Board data

```js
buildBoard({
  columns: [
    { offset: -800, cards: [
      { type: "screen", src: "screens/hero.jpg", w: 640, h: 400, theme: "light" },
      { type: "screen", src: "screens/hero.jpg", w: 640, h: 400, pos: "47% 52%", zoom: 2.1 }, // close-up
      { type: "phone",  src: "screens/m-hero.jpg", w: 214, finish: "#1d1f24", status: "#f6f5f2" },
      { type: "html",   html: "<div>…</div>", w: 800, h: 500, theme: "dark", cls: "brand" },
    ] },
  ],
});
```

| Token on `:root` | What it does |
|---|---|
| `--rot` | Board rotation. −24° for LTR products; +24° for RTL (the board rises to the left). |
| `--zoom` | Scales the whole board without re-tuning card sizes (0.6 fits 1600 × 1200). |
| `--board-h` | **Pin it.** With `auto` the tallest column sets the height, so lengthening one column re-centres the board and leaves a bare corner. |
| `--shift-x/y` | Nudges the board along its own (rotated) axes. |
| `--stage`, `--glow`, `--card-light/dark`, `--radius`, `--hair`, `--card-line`, `--shadow` | Brand. |

Layout tips:
- Every column must run past both canvas edges. The rotation lifts one side and drops the
  other, so short columns leave empty triangles in the corners.
- Masonry: column offsets differ by about 25 % of a card's height.
- No two neighbours show the same screen. For phone boards, column `i`, row `j` showing
  `VIEWS[(3i + j) % n]` keeps repeats three rows apart.
- Phones: pass `status` (the page's top colour) when the capture starts at the app's own header.
  The frame then paints a status bar under the notch, and the screenshot sits below it.
  Crop phone views to 390 × 797 so they fill that space exactly.
