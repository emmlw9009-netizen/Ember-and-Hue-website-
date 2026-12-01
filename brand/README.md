# Ember & Hue brand

**Logo: Pixel Ember, "Ember | Hue" split.** A pixel flame on a 7 × 7 grid.
The left half burns in warm ember tones, the right half cools into violet hue,
and a gold seam runs up the middle, so the company name is drawn as one mark.

![Logo overview](logo/overview.png)

## Files (`logo/`)

| File | Use |
| --- | --- |
| `mark.svg` | Full-colour mark on its own |
| `logo-horizontal-light.svg` / `-dark.svg` | Main logo on light / dark backgrounds |
| `logo-stacked-light.svg` / `-dark.svg` | Centred layouts, social avatars, print |
| `*-black.svg` / `*-white.svg` | One-colour versions (the "hue" half becomes outlined squares) |
| `favicon.svg`, `app-icon.svg` | Browser tab and app/home-screen icon |
| `png/` | PNG exports: app icons 16–512 px, 1024 px mark, 1600 px wide logos |

The lettering in the SVGs is converted to outlines, so it doesn't need the font installed.

## Alternate logos (`alternates/`)

Two finished alternates from the same Pixel Ember family. Each folder has the same
set of files as `logo/` (mark, horizontal and stacked logos in colour, black and white,
favicon, app icon, PNGs and an `overview.png`).

| Folder | Idea | Lettering |
| --- | --- | --- |
| `a-dot-matrix/` | The flame as round LED dots on a 7 × 9 grid, with a violet core | Sora Light, Regular "&" |
| `b-rising-sparks/` | A pixel flame with three sparks breaking away, cooling from gold to violet | Space Grotesk Medium |

![A · Dot Matrix](alternates/a-dot-matrix/overview.png)
![B · Rising Sparks](alternates/b-rising-sparks/overview.png)

Rising Sparks drops its sparks at icon sizes (`favicon.svg`, `app-icon.svg`), where they would be too small to see.

## Colour

| Name | Hex | Role |
| --- | --- | --- |
| Coal | `#141318` | Dark background, text on light |
| Ash | `#F3F1EC` | Light background |
| Ember | `#E8743B` | Primary warm accent |
| Char | `#D25A2C` | Ampersand on light backgrounds |
| Seam / Glow | `#F6B042` | Highlight, ampersand on dark |
| Hue | `#8B7CF6` | Primary cool accent |
| Dusk | `#5241C4` | Deep violet |

## Type

- **Geist**: Medium (500) for the wordmark and headings, Light (300) for the "&"
- **JetBrains Mono**: labels, small caps tags, technical details

## Clear space and minimum size

- Keep clear space of at least one mark pixel-square on every side (1/7 of the mark's width).
- Smallest sizes: mark 16 px, horizontal logo 120 px wide.

## Rebuilding

`tools/build_logo.py <fonts-dir> <out-dir> split|dots|sparks` regenerates every SVG from the grid
definitions. It needs `fonttools` and the Geist Light/Medium, Sora Light/Regular and Space Grotesk
Medium TTFs from Google Fonts. `tools/render_png.js <dir> <sheet.png>` makes the PNGs and an overview
sheet with Playwright.
