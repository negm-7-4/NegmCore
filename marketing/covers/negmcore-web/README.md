# NEGM CORE website — isometric screens grid

`output/negmcore-web-1600x1200.png` (+ `@2x`) — Dribbble shot of the premium NEGM CORE site
(React 19 + R3F + GSAP + Lenis, scroll-driven 3D machine, English and Arabic).

- **Recipe:** NEOM repo → `docs/design/isometric-screens-grid-recipe.md`, variant A, with phones
  mixed in (the site is responsive, so the phone sweep earns its place on the board).
- **Brand:** the site's own tokens. Black `#050505`, lime `#8fd46f` / `#a6f07f`, off-white
  `#e9e9e4`, lime-on-light `#3b5932`. Archivo at 125 % width for display, JetBrains Mono for
  labels, Alexandria for Arabic. All OFL, bundled in `fonts/` with their licences.
- **Board:** 9 columns. Desktop sections in English and in Arabic (RTL) side by side prove the
  bilingual build. Two brand cards: a wordmark card next to the hero in the middle, and a tokens
  card (swatches + type specimen). Membership is the site's only light section, so it is the
  light card on a dark board. The site has no dark/light theme toggle, so there are no fake
  dark twins.
- **Sections on the board:** hero (TRAIN DIFFERENT), THE CORE, FIVE SYSTEMS, LOAD MEETS
  STRUCTURE, BUILT TO PERFORM, MEASURED NOT GUESSED, YOUR MIX YOUR PROGRAM, ENGINEERED IN LAYERS,
  THE FLOOR / FREE WEIGHTS, schedule, membership ($159 / Private $320), BUILD YOUR CORE.

## Where the screens came from

The premium site lives only on the author's machine (`G:\Negm WebGL`). The GitHub version
(`claude/optimistic-galileo-ybd481`) is the older build from 2026-10-03, so it lacks most of
these sections. The three files in `source/` are the site's own screenshot sweep contact sheets
(12 sections each: English laptop, Arabic laptop, English phone), recovered from the build
session of 2026-10-08. `slice.py` cuts them into `screens/`:

| `screens/` | size | note |
|---|---|---|
| `en-laptop-*.png` | 600 × 281 | `en-laptop-membership` caught the footer, so the board skips it |
| `ar-laptop-*.png` | 600 × 281 | |
| `en-phone-*.png` | 300 × 510 | shorter than a full phone screen: top-aligned, the rest is the site's black |

**Resolution:** the laptop screens are 600 px wide, so the 1600 × 1200 PNG is sharp but the
`@2x` is soft up close. When the project is reachable (pushed to GitHub, or a Remote Control
folder), re-capture each section at 1440 × 900 (desktop, EN + AR) and 390 × 844 (phone) with
`marketing/kit/capture.cjs`. The site seeks through its own scroll hook, not `window.scrollTo`
(Lenis). Save them with the same names in `screens/` and re-render. No layout changes needed.
Only the `w`/`h` in `D()` and the phone `img` override would need a look.

## Rebuild

```bash
cd marketing/covers/negmcore-web
python3 slice.py                                  # source/*.jpg → screens/*.png
node ../../kit/render.cjs cover.html
```

Layout knobs live in `:root` of `cover.html`: `--zoom` (fit), `--shift-x` (keeps the centre
column, hero + wordmark card, in the middle), `--board-h` (pinned so long columns don't re-centre
the board). Column lists are explicit where neighbours would otherwise repeat a section.
