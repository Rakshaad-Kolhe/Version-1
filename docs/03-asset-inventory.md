# 03 — Asset Inventory

## Reused client assets (hot-linked — self-host before launch)
| Asset | Source | How it's used |
|---|---|---|
| Logo lock-up (430×76 PNG) | catalog.wlimg.com/1/1739020/other-images/12569-comp-image.png | Only the leaf-and-diamond mark is shown, cropped in CSS (`.brand-clip`) into a 44 px white tile. The baked-in certification text is not shown; the wordmark is re-set in Bricolage. Crop tuned against the real file in Chrome. |
| 29 product photos used (82–400 px) | 2.wlimg.com/product_images/bc-full/… | Shown in round "sample dish" crops. 25 are collages; `crop` in `data.js` selects the part containing the actual product (23 top-left quadrant, 1 top-right, 1 left half), `at` fine-tunes. 4 single-product shots (collagen, mineral yeast, soy sauce, malt) are shown whole. |

## Deliberately not used
| Asset | Reason |
|---|---|
| Photos for Protein Digest, Protein Digest NutriMin (chicks) and Bacteriological Peptone (petri dishes) | Pure stock imagery — no product visible. These show a neutral division-colour swatch instead. |
| Collage quadrants showing stock food, fruit, babies, fields and **third-party branded tubs** ("Casein", soy-protein retail packs) | Would misrepresent the products and display other companies' brands. |
| Home banners 127195/127196 (1200×360) | Generic stock banners. |
| Flipbook brochure thumbnails (175×228) | Too small; brochure PDF not retrievable from the build environment. |

Several source photos carry a faint diagonal marketplace watermark; it is barely visible at dish size but is another reason to commission new photography.

## Newly created assets
- Procedural 3D molecule and all scroll states (`js/scene.js`) — generated in code, no external models or textures.
- Static SVG chelate diagram (fallback when WebGL/JS is unavailable) — inline in `index.html`.
- CSS document stack (quality section) — a CSS 3D composition, not a 3D model.
- Favicon (inline SVG data URI).
- Typefaces: Bricolage Grotesque, Source Serif 4 (SIL Open Font License, self-hosted).
No stock photography was added.

## Recommendation
A half-day product shoot (each powder in a glass dish on neutral ground, shot top-down at ≥ 2000 px) would drop straight into the existing dish component and lift the catalogue more than any other single change.
