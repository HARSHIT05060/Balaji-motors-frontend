# Balaji EV Motors — website & Admin

Next.js 15 (App Router, JavaScript) site for Balaji EV Motors, authorised Tunwal E-Motors dealer, plus the `/admin` CMS. Tailwind CSS v4, GSAP + Lenis for motion.

Needs the API from the companion repository **Balaji-ev-motors-backend**.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3000  (API expected on :5000)
npm run build && npm start   # production
```

## Main routes

| Route | Page |
|---|---|
| `/` | Home — intro loader, featured models, categories, showroom, gallery strip |
| `/electric-vehicles` | Catalogue with category / battery / price filters (`/vehicles` redirects here) |
| `/electric-vehicles/[slug]` | Model page — gallery, builds & prices, specs, EMI and savings calculators, enquiry |
| `/categories/[slug]` | Catalogue pre-filtered to a category |
| `/compare` | Side-by-side comparison of up to 4 models |
| `/gallery` | Masonry photo gallery with category and model filters |
| `/book-test-ride`, `/contact`, `/service-support`, `/batteries-accessories`, `/about`, `/blog` | Supporting pages |
| `/admin` | CMS |

## Assets

- `public/assets/products/<slug>/` — Tunwal product photography, re-processed for this site
- `public/assets/lifestyle/` — riding photography
- `public/images/brand/` — Balaji logo files

`tools/tunwal-assets/assets.js` rebuilds the product images; `tools/scooter-trace/` regenerates the intro loader outline.
