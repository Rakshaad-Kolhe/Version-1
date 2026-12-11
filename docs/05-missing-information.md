# 05 — Missing, Unverified & To-Confirm

## Needs client confirmation
1. **Experience wording.** Site says est. 1987, "since last 30 years" and "more than 25 years". The redesign only says "since 1987".
2. **ISO version.** Header says ISO 9001:2015; Awards page lists ISO 9001-2008. Redesign uses 9001:2015 — confirm the current certificate.
3. **Product naming in the agriculture line.** Pages mix "Probiofer" and "Prota-Min" for the same items (URLs say probiofer-c/d, labels say Prota-Min). Redesign follows the menu labels.
4. **33 vs 32 products.** The catalogue lists "Protein Digest — Amino Acid Chelates (Mineral Proteinate)", but it has no photo or detail page. It is included, with a swatch.
5. **Prices.** List prices (e.g. caseinates ₹800/kg) appear on the current home page; they are intentionally omitted. Re-add if wanted.
6. **Leadership wording.** The company section reads "Built by technologists in Malkapur", based on the site's statement that Dr. A.G. Deshpande and Mr. S.P. Borgaonkar guide the company with food-technology and microbiology expertise. Confirm the client is happy with this framing.
7. **Turnover (₹50–100 Cr)** is published on the About page but not used in the redesign. Add it if the client wants it shown.

## Not available on the current site
- Certificate scans (certificate pages are empty) — the quality section lists the certificate names only.
- Detailed specs for many agriculture and feed items (their pages contain only a title and image).
- Export markets, capacity, client names, facility/team/lab photographs, founding story beyond the year.
- Social media profiles (none linked).
- Brochure PDF (/flip-pdf-11199.pdf) — host not reachable from the build environment.

## Backend integration required
- **Enquiry form:** currently opens the visitor's email app (or WhatsApp) with a composed message; no data is stored or sent by the site. Connect to a form endpoint (e.g. the client's CRM, Formspree, or a small serverless function) and keep the email fallback.
- **Assets:** move product images and the logo off wlimg.com.
- Analytics and cookie consent (none implemented).
