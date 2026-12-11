# Chaitanya Agro Biotech — website redesign (proposal build)

A single-page, scroll-driven site for Chaitanya Agro Biotech Pvt. Ltd. with a procedural WebGL hero, a searchable 33-product catalogue, product detail drawers, quality documentation, an awards timeline and an enquiry form.

## Run it locally
ES modules and the import map need a web server (opening `index.html` from disk will not run the scripts).

```bash
cd chaitanya-site
python3 -m http.server 8080        # or: npx serve .
# open http://localhost:8080
```

Three.js, GSAP and both typefaces are vendored in `vendor/` and `fonts/`, so the site runs without CDNs. **Product photos and the logo are hot-linked from the client's current image host (wlimg.com)** — they need an internet connection, and should be downloaded and self-hosted before launch (see `docs/03-asset-inventory.md`).

## Structure
```
index.html            semantic page, SEO/OG meta, import map
css/styles.css        design tokens + all styles (no framework)
js/data.js            every product, division, award and document — the single source of truth
js/main.js            nav, catalogue filter/search, drawer, enquiry form, scroll wiring
js/scene.js           procedural Three.js molecule scene (5 scroll states)
vendor/               three.module.min.js r170, RoomEnvironment.js, gsap 3.12.5 + ScrollTrigger
fonts/                Bricolage Grotesque (variable), Source Serif 4 (variable) — OFL
docs/                 research, creative, asset, technical, missing-info and QA reports + screenshots
```

## Editing content
All copy about products lives in `js/data.js`. Add a product by adding an object to `PRODUCTS` with a `div` id from `DIVISIONS`; the catalogue, counts, filters, search, drawer and enquiry dropdown update automatically. `crop`/`at` choose which part of a collage photo is shown in the round sample view.

## Before going live
1. Self-host the product photos and logo (ideally new photography — see asset report).
2. Connect the enquiry form to a backend (currently opens the visitor's email app or WhatsApp with the enquiry pre-filled; nothing is sent by the site itself).
3. Have the client confirm the items in `docs/05-missing-information.md`.
