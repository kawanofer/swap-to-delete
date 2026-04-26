#!/usr/bin/env python3
"""Generate all app icon and splash screen assets for Swap to Delete."""

from pathlib import Path
from PIL import Image, ImageDraw

# --- Design tokens ---
RED          = (255, 77,  77)
GREEN        = (34,  197, 94)
PHOTO_TINT   = (106, 170, 191)   # #0a7ea4 at 55% opacity over #e0e0e0
CARD_FILL    = (224, 224, 224)
CARD_STROKE  = (187, 187, 187)
TEXT_LINE_1  = (187, 187, 187)
TEXT_LINE_2  = (204, 204, 204)
WHITE        = (255, 255, 255)
DARK         = (26,  26,  26)

ASSETS = Path(__file__).parent.parent / "assets" / "images"


def draw_icon(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    w: float,
    monochrome: bool = False,
) -> None:
    """
    Draw the swipe-action icon.

    cx, cy  — pixel coordinate of the icon's visual center
    w       — total pixel width of the icon (maps SVG x 8→102, 94 units)
    """
    scale = w / 94.0
    # SVG content center: x=55, y=51 (card center)
    ox = cx - 55 * scale
    oy = cy - 51 * scale

    arrow_l  = DARK if monochrome else RED
    arrow_r  = DARK if monochrome else GREEN
    card     = (80, 80, 80) if monochrome else CARD_FILL
    stroke   = (60, 60, 60) if monochrome else CARD_STROKE
    photo    = (120, 120, 120) if monochrome else PHOTO_TINT
    tl1      = (100, 100, 100) if monochrome else TEXT_LINE_1
    tl2      = (90,  90,  90)  if monochrome else TEXT_LINE_2

    def px(x: float, y: float) -> tuple[float, float]:
        return (ox + x * scale, oy + y * scale)

    def rect(x1, y1, x2, y2) -> list:
        return [px(x1, y1), px(x2, y2)]

    r_arrow  = max(1, round(6 * scale))
    r_card   = max(1, round(6 * scale))
    r_photo  = max(1, round(3 * scale))
    r_text   = max(1, round(1.5 * scale))
    stroke_w = max(1, round(1.5 * scale))

    # Left arrow shaft
    draw.rounded_rectangle(rect(8, 38, 44, 50), radius=r_arrow, fill=arrow_l)
    # Left arrowhead
    draw.polygon([px(8, 44), px(22, 30), px(22, 58)], fill=arrow_l)

    # Photo card
    draw.rounded_rectangle(
        rect(35, 25, 75, 77),
        radius=r_card,
        fill=card,
        outline=stroke,
        width=stroke_w,
    )
    # Photo image area
    draw.rounded_rectangle(rect(39, 29, 71, 53), radius=r_photo, fill=photo)
    # Text lines
    draw.rounded_rectangle(rect(39, 57, 59, 60), radius=r_text, fill=tl1)
    draw.rounded_rectangle(rect(39, 64, 53, 67), radius=r_text, fill=tl2)

    # Right arrow shaft
    draw.rounded_rectangle(rect(66, 38, 102, 50), radius=r_arrow, fill=arrow_r)
    # Right arrowhead
    draw.polygon([px(102, 44), px(88, 30), px(88, 58)], fill=arrow_r)


def make_rgb(size: int, icon_ratio: float, monochrome: bool = False) -> Image.Image:
    """Solid white background + icon."""
    img = Image.new("RGB", (size, size), WHITE)
    draw = ImageDraw.Draw(img)
    draw_icon(draw, size / 2, size / 2, size * icon_ratio, monochrome)
    return img


def make_rgba(size: int, icon_ratio: float, monochrome: bool = False) -> Image.Image:
    """Transparent background + icon."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw_icon(draw, size / 2, size / 2, size * icon_ratio, monochrome)
    return img


if __name__ == "__main__":
    ASSETS.mkdir(parents=True, exist_ok=True)

    # icon.png — white bg, icon at 75% of canvas
    make_rgb(1024, 0.75).save(ASSETS / "icon.png", "PNG", optimize=True)
    print("✓ icon.png")

    # splash-icon.png — same as icon (displayed at 200px wide, centred on splash)
    make_rgb(1024, 0.75).save(ASSETS / "splash-icon.png", "PNG", optimize=True)
    print("✓ splash-icon.png")

    # android-icon-foreground.png — transparent, icon at 55% (fits within 66% safe zone)
    make_rgba(1024, 0.55).save(ASSETS / "android-icon-foreground.png", "PNG", optimize=True)
    print("✓ android-icon-foreground.png")

    # android-icon-background.png — solid white
    Image.new("RGB", (1024, 1024), WHITE).save(
        ASSETS / "android-icon-background.png", "PNG", optimize=True
    )
    print("✓ android-icon-background.png")

    # android-icon-monochrome.png — transparent, dark fills
    make_rgba(1024, 0.55, monochrome=True).save(
        ASSETS / "android-icon-monochrome.png", "PNG", optimize=True
    )
    print("✓ android-icon-monochrome.png")

    # favicon.png — 48×48, icon at 80%
    make_rgb(48, 0.80).save(ASSETS / "favicon.png", "PNG", optimize=True)
    print("✓ favicon.png")

    print("\nAll assets generated.")
