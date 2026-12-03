# NEGM CORE app — iPhone 13/14 phones board

`output/negmcore-app-1600x1200.png` (+ `@2x`) — Dribbble shot of the coach / trainee app.

- **Recipe:** NEOM repo → `docs/design/isometric-screens-grid-recipe.md`, variant B
  (a rotated board of phones).
- **Device:** iPhone 13 / 14 (6.1″, notch). Body ratio 2.052, screen 390 × 844 pt. Columns
  alternate Midnight `#1d1f24` and Starlight `#e9e4dc`.
- **Brand:** taken from the app screens: warm off-white `#f6f5f2`, dark theme `#09090b`, and
  one orange → red CTA gradient (`#fd8f3f → #f34256`). The stage is warm black, so that gradient
  is the only colour on the canvas. It also lights the hero phone from behind.
- **Board:** 11 columns × 6 phones. Ten different views: coach dashboard (top / bottom),
  trainee Today (EN / AR / dark, top / bottom), and workout (EN light / AR dark). Column `i`,
  row `j` shows `VIEWS[(3i + j) % 10]`, so the same screen never sits next to itself.

## Rebuild

```bash
cd marketing/covers/negmcore-app
python3 crop.py                                   # source/*.png → screens/*.jpg (390 × 797)
node ../../kit/render.cjs cover.html
```

To add screens, drop 390-pt-wide captures into `source/` (simulator, `flutter screenshot`, or
Playwright at 390 × 844), list them in `crop.py` and in `VIEWS` in `cover.html`. More distinct
screens (onboarding, login, profile, settings, empty states) make the board richer. Right now
each view appears about 6 times.
