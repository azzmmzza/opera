# Song art spec v2 — Ramon Casas lithograph vignettes (tangofor.life)

One animated SVG per song of the 2025-03-22 Nova Hall setlist, redrawn for the site's new look:
**a Catalan Modernisme poster in the manner of Ramon Casas, c. 1900** — like a small vignette cut
from a lithographed poster. Each piece is a *visual concept* of the song (its image/story), not an
illustration of lyrics — never put lyric text in the art.

The old night-blue/gold version of each song is in `assets/art/NN-slug.svg` — read it for the
song's concept and motion idea, then redraw it in the new style. Do not edit the old files.

## File
- `assets/art/casas/NN-slug.svg` (same NN-slug names as the old files). Self-contained: no external fonts, images, scripts.
- `viewBox="0 0 400 400"`, no width/height attributes. It is shown cropped to a **circle**, so keep the
  subject inside the central ~340px circle.
- No `<text>` elements. Hand-written paths, no base64, no traced bitmaps. Keep each file under ~14 KB.

## Look
- Background: warm cream paper. Fill the full 400×400 with paper `#efe3c8`; you may add a soft
  vignette towards paper-dark `#e2d2ae` at the edges and a very subtle lithograph grain
  (an `feTurbulence` filter at low opacity is fine, used once).
- Drawing: **confident dark charcoal contour lines** (ink `#2a211c`, stroke 2.5–5px, round caps/joins,
  slightly varied weight) around **large flat areas of muted colour**. Sinuous Art Nouveau curves.
  Big simple shapes, lots of empty paper. No gradients on the shapes themselves (flat fills only);
  no thin gold line-work, no glow, no starry night.
- Palette (use only these, plus opacity):
  - paper `#efe3c8`, paper-dark `#e2d2ae`
  - ink `#2a211c`
  - midnight `#1f2f4a`, slate blue `#4d6a8a`
  - rose `#a8323a`, wine `#6b1f2a`, blush `#d9a39a`
  - ochre `#b88a3a`, olive `#6e7a4a`
- One figure or object as the hero, drawn big, e.g. for a night song a midnight-blue flat sky shape
  behind the subject rather than a full dark background.

## Motion
- CSS `@keyframes` inside a `<style>` in the SVG. No SMIL, no JS. The site pauses these animations
  and drives their `currentTime` from scroll (Web Animations API), so: every animation must be a
  CSS animation with `animation-iteration-count: infinite` and a duration of 4–12 s.
- Slow and breathing, tango-like: pauses, sudden accents, a held breath — not a constant spin.
  One main movement plus at most 1–2 subtle ones (e.g. a shawl swaying, smoke curling, a petal falling).
- Must include: `@media (prefers-reduced-motion: reduce){ *{animation:none!important} }`
- Use `transform-box: fill-box; transform-origin: …;` when rotating/scaling shapes.
- The static first frame (animation off) must still be a complete, good image.

## Checklist before you finish
- `xmllint --noout file.svg`
- Render a PNG and look at it with the Read tool:
  `rsvg-convert -w 400 file.svg -o <your scratch dir>/NN.png` (rsvg ignores CSS animation — that shows the static frame).
- Make a contact sheet of your pieces with ImageMagick (`magick montage …`) and check they read as one
  family with each other: same paper, same ink weight, same palette.
