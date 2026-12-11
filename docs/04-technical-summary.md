# 04 — Technical Summary

**Stack:** hand-written HTML5 + CSS + vanilla ES modules. No framework or build step needed. Libraries vendored: three.js r170, GSAP 3.12.5 + ScrollTrigger.

## 3D implementation (`js/scene.js`)
- One `InstancedMesh` of up to 460 spheres (300 on small screens) with `MeshPhysicalMaterial` (clearcoat) lit by a PMREM `RoomEnvironment` + key light; a second instanced mesh draws bonds.
- Five precomputed state buffers (position, scale, colour per particle): chelate + orbital halo → α-helix protein chain → hydrolysed fragments → chelate clusters → powder cloud. A staggered interpolation makes particles leave in sequence so each morph reads as a process.
- Bonds are recomputed every frame from live atom positions and fade out as the molecule breaks apart.
- Screen-space HTML labels ("Mineral ion", "Glycine") are projected from 3D atom positions.
- Scroll position of the `#story` section drives the state (sticky stage + overlaid step panels); pointer adds gentle parallax.
- Layout adapts: right of the headline on desktop; on phones the molecule is sized to fit the measured empty band above the hero copy.
- Rendering pauses when the story section is off-screen.

## Motion
- One GSAP hero entrance timeline. Scroll-linked molecule. Drawer slide, catalogue item entrance, document-stack fan and nav hide/show respond to user actions only.
- `prefers-reduced-motion`: no entrance animation, no idle molecule motion, instant scroll, no drawer/card animation — the molecule still changes state with scroll.

## Interactions
Mobile full-screen menu (Esc closes) · active-section nav marker · division index → filtered catalogue · chips (radio group with arrow-key support) + full-text search across names, specs and applications, with empty state · product drawer on native `<dialog>` (focus trap, Esc, focus returns to the card) · "Enquire about this product" pre-fills product + CoA/MSDS · enquiry form validation → composes an email (to: mkt.cabt@…, cc: mktccm@…) or WhatsApp message · document stack fans on hover/focus/tap.

## Responsive
Fluid type with `clamp()`, one edge variable (`--edge`) aligning every section from 360 px to 1920 px+, swipeable chip row and compact list rows on phones, sticky toolbar that moves up when the nav hides on desktop.

## Accessibility & SEO
Skip link, landmark structure, one H1, logical H2/H3 order, visible amber focus rings, ≥ 40 px tap targets, alt text on all product images, `aria-live` result count, labelled form fields with inline error message, `noscript` fallback, title/description/Open Graph meta.

## Fallbacks
No WebGL → static SVG chelate. No JS → static SVG, full text content, `noscript` pointer to email for the catalogue. Broken product image → division swatch.

## Performance notes
Main script ~30 KB unminified; three.js (690 KB min, ~170 KB gzip) loads via dynamic import after the page is interactive. Product images lazy-load. Measured 60 fps through all scroll states on a desktop GPU (Chrome, 1536×782 @1.25×). Suggested next step: bundle with esbuild/Vite to tree-shake three.js (~50 % smaller) and pre-render the catalogue HTML for crawlers.
