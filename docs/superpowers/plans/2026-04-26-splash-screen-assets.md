# Splash Screen & App Icon Assets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate all six custom app icon and splash screen PNG files using a Python + Pillow script, replacing the default Expo template assets.

**Architecture:** A single self-contained script `scripts/generate-assets.py` draws the swipe-action icon (left red arrow + photo card + right green arrow) at multiple sizes and saves each file directly to `assets/images/`. The icon's coordinate system is defined in a 110-unit SVG-like space and scaled to any target size, so all icon variants share one drawing function.

**Tech Stack:** Python 3, Pillow 10.x (`from PIL import Image, ImageDraw`)

---

## File Map

| File | Action | Purpose |
|---|---|---|
| `scripts/generate-assets.py` | Create | Draws and saves all 6 PNG files |
| `assets/images/icon.png` | Overwrite | iOS home screen icon (1024×1024, white bg) |
| `assets/images/splash-icon.png` | Overwrite | Centered on splash screen (1024×1024, white bg) |
| `assets/images/android-icon-foreground.png` | Overwrite | Android adaptive icon foreground (1024×1024, transparent) |
| `assets/images/android-icon-background.png` | Overwrite | Android adaptive icon background (1024×1024, white) |
| `assets/images/android-icon-monochrome.png` | Overwrite | Android monochrome icon (1024×1024, transparent) |
| `assets/images/favicon.png` | Overwrite | Web favicon (48×48, white bg) |
| `app.json` | Modify | Change `adaptiveIcon.backgroundColor` to `#ffffff` |

---

## Design Reference

**SVG coordinate space** (110×110 viewBox — all coordinates below are in these units):

| Shape | Coordinates |
|---|---|
| Left arrow shaft | rect (8,38)→(44,50), rx=6 |
| Left arrowhead | polygon (8,44)(22,30)(22,58) |
| Photo card | rect (35,25)→(75,77), rx=6 |
| Photo tint (image area) | rect (39,29)→(71,53), rx=3 |
| Text line 1 | rect (39,57)→(59,60), rx=1 |
| Text line 2 | rect (39,64)→(53,67), rx=1 |
| Right arrow shaft | rect (66,38)→(102,50), rx=6 |
| Right arrowhead | polygon (102,44)(88,30)(88,58) |

**Content bounding box:** x: 8→102 (94 units wide), visual center: x=55, y=51

**Colors:**

| Token | Value | Used for |
|---|---|---|
| `RED` | `(255, 77, 77)` | Left arrow |
| `GREEN` | `(34, 197, 94)` | Right arrow |
| `PHOTO_TINT` | `(106, 170, 191)` | Photo area (blue #0a7ea4 at 55% opacity pre-composited over card gray) |
| `CARD_FILL` | `(224, 224, 224)` | Photo card body |
| `CARD_STROKE` | `(187, 187, 187)` | Photo card border |
| `TEXT_LINE_1` | `(187, 187, 187)` | Longer text line |
| `TEXT_LINE_2` | `(204, 204, 204)` | Shorter text line |
| `WHITE` | `(255, 255, 255)` | Solid backgrounds |
| `DARK` | `(26, 26, 26)` | Monochrome icon fills |

---

## Task 1: Write the verification script

**Files:**
- Create: `scripts/verify-assets.py`

- [ ] **Step 1: Create the verification script**

```python
#!/usr/bin/env python3
"""Verify all generated asset files exist and have correct dimensions."""

import sys
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).parent.parent / "assets" / "images"

EXPECTED = {
    "icon.png":                    ((1024, 1024), "RGB"),
    "splash-icon.png":             ((1024, 1024), "RGB"),
    "android-icon-foreground.png": ((1024, 1024), "RGBA"),
    "android-icon-background.png": ((1024, 1024), "RGB"),
    "android-icon-monochrome.png": ((1024, 1024), "RGBA"),
    "favicon.png":                 ((48, 48),     "RGB"),
}

errors = []
for name, (size, mode) in EXPECTED.items():
    path = ASSETS / name
    if not path.exists():
        errors.append(f"MISSING: {name}")
        continue
    img = Image.open(path)
    if img.size != size:
        errors.append(f"WRONG SIZE: {name} expected {size}, got {img.size}")
    if img.mode != mode:
        errors.append(f"WRONG MODE: {name} expected {mode}, got {img.mode}")

if errors:
    print("FAIL")
    for e in errors:
        print(f"  {e}")
    sys.exit(1)
else:
    print("PASS — all 6 assets correct")
```

- [ ] **Step 2: Run the verification (expect FAIL — assets not generated yet)**

```bash
python3 scripts/verify-assets.py
```

Expected output:
```
FAIL
  MISSING: icon.png
  MISSING: splash-icon.png
  ...
```

---

## Task 2: Write the asset generation script

**Files:**
- Create: `scripts/generate-assets.py`

- [ ] **Step 1: Create the script**

```python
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
```

- [ ] **Step 2: Run the generator**

```bash
python3 scripts/generate-assets.py
```

Expected output:
```
✓ icon.png
✓ splash-icon.png
✓ android-icon-foreground.png
✓ android-icon-background.png
✓ android-icon-monochrome.png
✓ favicon.png

All assets generated.
```

- [ ] **Step 3: Run the verification (expect PASS)**

```bash
python3 scripts/verify-assets.py
```

Expected output:
```
PASS — all 6 assets correct
```

- [ ] **Step 4: Visually inspect the generated icons**

```bash
python3 - <<'EOF'
from PIL import Image
imgs = [
    "assets/images/icon.png",
    "assets/images/android-icon-foreground.png",
    "assets/images/android-icon-monochrome.png",
    "assets/images/favicon.png",
]
for p in imgs:
    img = Image.open(p)
    print(f"{p}: {img.size} {img.mode}")
EOF
```

Then open `assets/images/icon.png` in an image viewer and confirm:
- White background
- Red left arrow visible on the left
- Gray photo card in the center with a blue-tinted image area
- Green right arrow on the right

- [ ] **Step 5: Commit the scripts**

```bash
git add scripts/generate-assets.py scripts/verify-assets.py
git commit -m "feat: add asset generation script for splash screen and icons"
```

---

## Task 3: Update app.json

**Files:**
- Modify: `app.json`

- [ ] **Step 1: Update `adaptiveIcon.backgroundColor`**

In `app.json`, change the `android.adaptiveIcon.backgroundColor` field from `"#E6F4FE"` to `"#ffffff"`:

```json
"adaptiveIcon": {
  "backgroundColor": "#ffffff",
  "foregroundImage": "./assets/images/android-icon-foreground.png",
  "backgroundImage": "./assets/images/android-icon-background.png",
  "monochromeImage": "./assets/images/android-icon-monochrome.png"
}
```

- [ ] **Step 2: Commit**

```bash
git add app.json assets/images/icon.png assets/images/splash-icon.png \
  assets/images/android-icon-foreground.png assets/images/android-icon-background.png \
  assets/images/android-icon-monochrome.png assets/images/favicon.png
git commit -m "feat: replace placeholder Expo icons with custom swipe-action design"
```
