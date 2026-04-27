# Splash Screen & App Icon Design

**Date:** 2026-04-26  
**Status:** Approved

## Overview

Replace all placeholder Expo template assets with a custom icon set that communicates the core gesture of the app: swipe left to delete, swipe right to keep.

## Icon Concept

**Swipe Action** — three elements arranged horizontally:

1. **Left arrow (red `#ff4d4d`)** — arrow shaft + arrowhead pointing left, represents the delete swipe
2. **Photo card (center)** — rounded rectangle with a blue tinted image area (`#0a7ea4`) and two placeholder text lines beneath, represents a media item
3. **Right arrow (green `#22c55e`)** — arrow shaft + arrowhead pointing right, represents the keep swipe

## Design Tokens

| Token | Value | Usage |
|---|---|---|
| Delete arrow | `#ff4d4d` | Left arrow (shaft + head) |
| Keep arrow | `#22c55e` | Right arrow (shaft + head) |
| Photo tint | `#0a7ea4` | Image area inside photo card |
| Card fill | `#e0e0e0` | Photo card body |
| Card stroke | `#bbbbbb` | Photo card border |
| Background | `#ffffff` | All icons with solid background |

## Output Files

All files written to `assets/images/`.

| File | Size | Background | Notes |
|---|---|---|---|
| `icon.png` | 1024×1024 | White `#ffffff` | iOS home screen icon; OS applies rounded mask |
| `splash-icon.png` | 1024×1024 | White `#ffffff` | Displayed at 200px wide on splash screen |
| `android-icon-foreground.png` | 1024×1024 | Transparent | Icon centered within the 66% safe zone (~680px) |
| `android-icon-background.png` | 1024×1024 | Solid white `#ffffff` | Replaces the Expo template background |
| `android-icon-monochrome.png` | 1024×1024 | Transparent | Single dark-tone foreground for system theming |
| `favicon.png` | 48×48 | White `#ffffff` | Web tab icon, simplified at small size |

## app.json Changes

Update `android.adaptiveIcon.backgroundColor` from `#E6F4FE` to `#ffffff` to match the new background image.

Splash screen config remains unchanged (`imageWidth: 200`, `resizeMode: contain`, `backgroundColor: "#ffffff"`).

## Implementation

**Tool:** Python 3 + Pillow (already installed)  
**Script:** `scripts/generate-assets.py`

The script draws each asset using PIL primitives (rounded rectangles, polygons, rectangles) and saves to the correct paths. Re-run the script whenever the design needs to change.

### Drawing approach per shape

- **Arrow:** rectangle (shaft) + filled polygon (arrowhead)
- **Photo card:** `ImageDraw.rounded_rectangle` for outer card, inner blue rectangle for image area, two short rectangles for text lines
- **Safe zone (foreground icon):** icon scaled to ~55% of canvas and centered
- **Monochrome:** same layout, all fills replaced with dark tone `#1a1a1a`
- **Favicon:** canvas 48×48, shapes scaled proportionally
