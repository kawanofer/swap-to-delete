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
