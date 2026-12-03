# NEGM CORE website — isometric screens grid cover

`output/negmcore-web-1600x1200.png` (+ `@2x`) — Dribbble shot of the immersive 3D gym site.

- **Recipe:** NEOM repo → `docs/design/isometric-screens-grid-recipe.md`, variant A.
- **Brand:** the site's `src/styles/tokens.css` / `docs/DESIGN.md`: black and white worlds,
  iron greys, signal green kept under 8 %, Barlow Condensed caps, radius 0, 1 px hairlines.
- **Board:** light and dark chapters side by side, 3 close-up crops (plate, plate rack, mass
  specs), a brand card and a design-system card in the centre, and two columns of iPhone 13/14.

## Rebuild

The screens come from the website branch (`claude/optimistic-galileo-ybd481`, Vite + Three.js),
which exposes a QA hook at `/#qa` (`window.__qa.seek(progress)`). Lenis ignores
`window.scrollTo`, so every shot seeks a chapter to a set progress instead:

```bash
# 1. on the website branch
npm run build && npx vite preview --port 4174 --strictPort
# 2. capture (10 desktop + 7 mobile chapter frames, WebGL on SwiftShader)
node marketing/kit/capture.cjs marketing/covers/negmcore-web/shots.json
# 3. render
node marketing/kit/render.cjs marketing/covers/negmcore-web/cover.html
```

The shot names give the chapter and its progress: `d-mass-55` is desktop, chapter `mass`, at 55 %.

Captured from the branch as pushed on 2026-10-03. Re-capture after pushing newer local work.
