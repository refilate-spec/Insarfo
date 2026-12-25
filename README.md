# Insarfo
# INSARFO — India's Information & Opportunity Portal

> **Tagline:** Find Information. Discover Opportunities. Move Forward.

INSARFO is a static, zero-build, GitHub Pages-ready Indian Information & Discovery Portal built with **HTML5**, **Tailwind CSS (CDN)**, **Vanilla JavaScript (ES Modules)**, and **Static JSON datasets**.

## Key Features
- **8-Vertical Information Dashboard**: Latest Jobs, Results, Admit Cards, Answer Keys, Admissions, Scholarships, Government Schemes, and Important Updates.
- **State & Qualification Discovery**: Filter opportunities across all 28 Indian States & 8 Union Territories or by educational qualification (10th, 12th, Graduate, Diploma, ITI).
- **Client-Side Multi-Dataset Search Engine**: Debounced live search, search history, relevance/latest/deadline sorting, and multi-facet filters (`search.html`).
- **Permanent Shareable URLs**: Every record resolves via `view.html?id=<record-id>` with dynamic client-side SEO tags, Open Graph updates, breadcrumbs, copy-link, WhatsApp/Telegram/Facebook sharing, and LocalStorage bookmarks.
- **Dual Content Templates**: Compact data-table layout for Recruitment/Exams/Schemes and long-form readable layout with Table of Contents & Reading Progress bar for Articles/Guides.
- **AGS Ads Engine**: Standalone, non-intrusive ad configuration (`/ads/ads-data.js` & `/ads/ads.js`) supporting priority ordering, active/expiry date checks, and automatic hiding of empty placements.

## Static SEO Limitation Note
Because GitHub Pages serves static files without server-side rendering, social media link preview bots (WhatsApp/Twitter/Facebook crawlers) read default meta tags from `view.html` rather than executing JavaScript. Browsers and search engines executing JS receive full dynamic `<title>`, `<meta description>`, canonical, and JSON-LD structured data updates.

## GitHub Pages Deployment Instructions
1. Create a new public or private repository on GitHub (e.g., `insarfo`).
2. Upload all files and folders preserving the exact directory tree (`index.html`, `assets/`, `data/`, `ads/`, `pages/`).
3. Open **Repository Settings** &rarr; **Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)` folder, then click **Save**.
6. Wait 1–2 minutes and open your published GitHub Pages URL. All asset and JSON fetch paths use relative resolution (`./`) so the site works seamlessly in both repository subdirectories (`username.github.io/insarfo/`) and custom domains.
