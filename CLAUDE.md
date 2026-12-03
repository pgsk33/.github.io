# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static marketing/support website for **nostream dev** (Paul Gesekus), hosted on GitHub Pages at **nostream.tech** (also reachable via nostream.de). It promotes two Android apps for Nothing phones:

- **Dot Hub** — Glyph Matrix toys, package `com.gesekus.dothub`
- **N Clock** — clock app, package `de.nostream.nclock`

There is **no build system, framework, package manager, or test suite** — just hand-edited `.html` and `.css` files served as-is. To preview, open an HTML file in a browser or serve the root with any static server (e.g. `python -m http.server`). Changes go live by committing to the repo's GitHub Pages branch.

## Architecture & conventions

**Two design systems, split by page.** Class names and comments are a mix of English and German throughout; match the surrounding file. Fonts are always loaded locally from `fonts/` via `@font-face` — **don't add CDN font links** in either system.

- **`nostream_new_n_design.css` + `nostream_new_n_design.js`** — the **nostream new n** design language, used on the *general site*: `index`, `blog`, `cmf-clip-pro-review`, `impressum`, `privacy_policy`, `404` and `news/*.html`. Warm paper `#f5f5f0` in light / pure black in dark, red `#d71920`, system sans with tight negative letter-spacing, Space Mono for small uppercase labels, pill buttons (`999px`), rounded cards (`24px`), dot-grid card hover and corner "screws" (`.nnd-screw`). Classes and tokens use the `nnd-` prefix (`.nnd-hero`, `--nnd-red`, …); the old `stylesheet.css` names (`--accent-color`, `--bg-color`, …) are kept as **aliases** in the same `:root` so existing inline styles still resolve. `nostream_new_n_design.js` is a blocking `<script src>` in `<head>` — it applies the stored theme before first paint and injects the light/dark/system toggle into `<header>`, so the nav markup stays byte-identical across files.
- **`stylesheet.css`** — the *product pages*: `dot-hub.*`, `nclock.*`, `d/`, `app_faq`, `adservice/*`, `news/newsplaceholder.html`. Pure black, `--accent-color` `#ff0000`, Space Mono everywhere, dot-grid background.
- **`docs.css`** — the developer docs: `developers.html`, `dothub_json_format.html`.

Do not migrate pages between these systems without being asked.

**No templating — header/footer are duplicated.** Each page inlines its own `<header>`/`<nav>` and `.footer-copyright` block. There is no include mechanism, so **any change to the nav links or footer must be applied by hand to every HTML file** (root pages use relative paths like `index.html`; pages in `news/` and `adservice/` use `../`). The active nav item is marked with `class="accent"`.

**`?platform=app` in-app embed mode.** Several pages are designed to be loaded inside the Android apps' WebViews. A `DOMContentLoaded` script checks `URLSearchParams.get('platform') === 'app'` and, when true, hides the site chrome (header, footer, page content) and expands a single card/banner to fill the viewport (`100vh`/`100vw`). Without the param the page renders as a normal web page. When editing these pages, keep both presentations working:
- `news/*.html` — change logs (e.g. `nclocknews.html`) that surface as an in-app news card.
- `adservice/nclock.html` — an embeddable ad banner. Its `<head>` also contains an **early redirect**: any web visitor *without* `?platform=app` is sent straight to the Play Store before render. The visible landing content is only a JS-disabled fallback.

**`mobile_view.css`** holds styles (`.app-news-card`, etc.) used only by the in-app embedded views; it's linked *after* the page's main stylesheet on those pages. The embedded card must keep looking exactly as it did under `stylesheet.css` — black, Space Mono, uppercase, `#ff0000` accent. On the `nostream_new_n_design.css` news pages that is preserved deliberately: `nostream_new_n_design.js` forces `data-theme="dark"` when `?platform=app`, and `nostream_new_n_design.css` re-pins `--accent-color`/`--bg-color`/`--fg-color` plus the mono font and uppercase headings inside `.app-news-card`. Keep those guards intact when editing either file.

**SEO files are manual.** `sitemap.xml` and per-page `<link rel="canonical">` / Open Graph / JSON-LD tags are maintained by hand. Canonical URLs use the `nostream.tech` domain. When adding a page, add its `<loc>` to `sitemap.xml` and set its canonical link.