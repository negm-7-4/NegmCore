"""
Cuts the app screenshots in source/ into phone-sized views in screens/.

    python3 crop.py

Each view is 390 x 797 pt: the iPhone 13/14 screen (390 x 844) minus the 5.6 % status bar
that the phone frame paints above it. Long screens give two views (top and bottom) so the board
has ten different screens.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
W, H = 390, 797

# view name -> (source file, "top" | "bottom")
VIEWS = {
    "coach-top": ("coach", "top"),
    "coach-bottom": ("coach", "bottom"),
    "today-top": ("today", "top"),
    "today-bottom": ("today", "bottom"),
    "today-ar-top": ("today-ar", "top"),
    "today-ar-bottom": ("today-ar", "bottom"),
    "today-dark-top": ("today-dark", "top"),
    "today-dark-bottom": ("today-dark", "bottom"),
    "workout": ("workout", "top"),
    "workout-ar": ("workout-ar", "top"),
}


def main() -> None:
    out = HERE / "screens"
    out.mkdir(exist_ok=True)
    for name, (source, edge) in VIEWS.items():
        image = Image.open(HERE / "source" / f"{source}.png").convert("RGB")
        if image.width != W:
            image = image.resize((W, round(image.height * W / image.width)), Image.LANCZOS)
        top = 0 if edge == "top" else max(0, image.height - H)
        image.crop((0, top, W, top + H)).save(out / f"{name}.jpg", quality=92)
        print(f"  ✓ {name}  ({source}, {edge})")


if __name__ == "__main__":
    main()
