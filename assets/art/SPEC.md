# Song art spec — tangofor.life

One animated SVG per song of the 2025-03-22 Nova Hall setlist. Each is a *visual concept* of the song
(its image/story), not an illustration of lyrics — never put lyric text in the art.

## File
- `assets/art/NN-slug.svg` (NN = track number, 2 digits). Self-contained: no external fonts, images, scripts.
- `viewBox="0 0 400 400"`, no width/height attributes. Must look good cropped to a circle or square.
- No `<text>` elements (the site prints titles in HTML).
- Keep each file under ~12 KB. Hand-written paths, no base64, no traced bitmaps.

## Look
Night in Buenos Aires seen through a poster: flat shapes, thin gold line-work, a few bold fills, lots of dark space.
Palette (use only these, plus opacity):
- night `#06101f`, deep blue `#0c2347`, blue `#1d4e89`
- rose `#b3122e`, wine `#5a0a1a`
- gold `#d9b45a`, pale gold `#f1d98f`, cream `#f3e6cc`
Background: fill the full 400×400 with night/deep-blue (a radial gradient is fine).
Line-work: gold strokes 1.5–3px, `stroke-linecap="round"`.

## Motion
- CSS `@keyframes` inside a `<style>` in the SVG (works when the SVG is used via `<img>`). No SMIL, no JS.
- Slow and breathing: loops of 4–12 s, ease-in-out. One main movement per piece plus at most 1–2 subtle ones.
  Tango motion: pauses, sudden accents, a held breath — not a constant spin.
- Must include:
  `@media (prefers-reduced-motion: reduce){ *{animation:none!important} }`
- Use `transform-box: fill-box; transform-origin: center;` when rotating/scaling shapes.
- The static first frame (animation off) must still be a complete, good image.

## Checklist before you finish
- Parses as XML: `xmllint --noout file.svg`
- Render a PNG to eyeball it: `rsvg-convert -w 400 file.svg -o /tmp/claude-1000/.../check.png` (or chromium headless) and look at it with the Read tool.
