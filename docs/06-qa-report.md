# 06 — Quality Assurance Report

## How it was tested
- **Headless Google Chrome (Playwright)** in the build environment, software WebGL: full page at 1440×900, 1280×800, 390×844, 360×740; scripted interaction tests; reduced-motion, WebGL-disabled and JS-disabled runs. Client image hosts were blocked there, so image fallbacks were exercised.
- **Your own Chrome (Claude in Chrome)**: verified the real logo and all 32 linked product images load and crop correctly, and ran the 3D scene on a real GPU — **60 fps in every scroll state** (1536×782, DPR 1.25).

## Automated interaction checks — all passing
Division row filters the catalogue (4 of 33 in Pharma & API) · chip state and arrow-key navigation · search ("glycinate" → 3 correct results) and empty state · drawer opens with correct product, focus moves to Close, Esc closes, focus returns to the card · "Enquire" pre-fills product + CoA/MSDS · form blocks empty submit, flags name/email/message, shows a clear error · valid submit composes the correct mailto (to/cc/subject/body) · document stack toggles on tap · mobile menu opens, closes after navigation · 0 broken in-page anchors · 0 images without alt · no tap targets under 32 px · 0 horizontal overflow on mobile · **0 JavaScript errors** (only the software renderer's own GPU performance notices).

## Refinement passes
**Pass 1 — Visual**
- Mobile menu sheet covered the page (`display:flex` overrode `hidden`) → fixed.
- Hero headline glyphs collided at 76% width and the hero overflowed the first screen → re-tuned width/tracking, height-aware type size.
- Section left edges differed (72 px vs 132 px) → one `--edge` variable for nav, panels, sections, footer.
- 3D labels sat on top of atoms → re-anchored to outer atoms, left/right aligned.
- Frosted step cards smeared the molecules behind them → solid cards.
- Chelate clusters ran off-screen → tighter ring; helix beads slimmed.
- Quality heading touched its paragraph → spacing fixed. Product count corrected from 32 to 33 (and now computed from data).

**Pass 2 — Interaction**
- Mobile hero: molecule collided with the headline at 360×740 → the molecule now measures the free band above the copy and scales to fit it.
- "Browse 33 products" had stray gaps (flex gap between text nodes) → fixed.
- Mobile catalogue toolbar stacked into a tall sticky block → swipeable chip row with snap padding, static on phones; compact list rows.
- Desktop sticky toolbar left a gap when the nav hid → follows the nav.
- Form submit made testable without sending anything (single `openUrl` exit point).

**Pass 3 — Production**
- With JS off the hero had no illustration → SVG chelate shown by default, hidden only once 3D starts; `noscript` note added to the catalogue.
- Real-browser image check found the photos are mostly stock collages, some with third-party branded tubs → switched to quadrant-cropped "sample dish" views showing only the client's powder; 3 stock-only images replaced by swatches.
- Logo crop was clipping the mark and leaking the wordmark → re-cropped against the real file.
- Verified reduced-motion, no-WebGL fallback, GPU frame rate.

## Remaining limitations
- The complete page was not rendered in your Chrome with real images in one pass (your Chrome cannot reach the build environment, and the client's domain blocks CDN scripts). The images and the 3D scene were verified there separately, and the full page was verified in headless Chrome.
- Not tested on Safari/iOS or Firefox. `font-stretch` on variable fonts and `:has()` (used only for checked-chip styling) are well supported, but should be checked on real iPhones before launch.
- Product photos are low resolution (≤ 400 px); they look acceptable in small dishes but soft in the drawer on high-DPI screens.
- Catalogue is rendered client-side (fine for Google, weaker for other crawlers) — pre-render before launch.
