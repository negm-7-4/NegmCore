"""
Cuts the site's sweep contact sheets (source/) into one image per screen (screens/).

    python3 slice.py

The sheets come from the site's own screenshot sweep (tests/sweep.mjs in the project):
a grid of captures on a #282828 sheet, each with a 10 px file-name strip on top. Gaps are
found from the sheet itself (columns and rows with no detail), so a re-exported sheet with a
different grid still slices correctly.
"""
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SECTIONS = [
    "hero", "core-1", "core-4", "core-6", "core-8", "performance",
    "training", "machine", "experience", "schedule", "membership", "final",
]
SHEETS = {
    "sweep-en-laptop.jpg": "en-laptop",
    "sweep-ar-laptop.jpg": "ar-laptop",
    "sweep-en-phone.jpg": "en-phone",
}
SHEET_GREY = 40  # sheet background and file-name strip


def bands(flat: np.ndarray) -> list[tuple[int, int]]:
    """Ranges between the flat (gap) lines."""
    out, start = [], None
    for i, is_gap in enumerate(flat):
        if not is_gap and start is None:
            start = i
        elif is_gap and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(flat)))
    return [b for b in out if b[1] - b[0] > 50]


def main() -> None:
    out = HERE / "screens"
    out.mkdir(exist_ok=True)
    for sheet, prefix in SHEETS.items():
        image = Image.open(HERE / "source" / sheet).convert("RGB")
        lum = np.asarray(image).astype(float).mean(axis=2)
        cols = bands(lum.std(axis=0) < 4)
        rows = bands(lum.std(axis=1) < 4)
        cells = [(x, y) for y in rows for x in cols]
        assert len(cells) == len(SECTIONS), (sheet, len(cells))
        for name, ((x0, x1), (y0, y1)) in zip(SECTIONS, cells):
            top = y0
            while top < y0 + 40 and abs(np.median(lum[top, x0:x1]) - SHEET_GREY) < 6:
                top += 1  # skip the file-name strip
            image.crop((x0, top, x1, y1)).save(out / f"{prefix}-{name}.png")
            print(f"  ✓ {prefix}-{name}  {x1 - x0}×{y1 - top}")


if __name__ == "__main__":
    main()
