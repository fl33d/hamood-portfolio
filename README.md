# hamood — personal portfolio

A responsive personal portfolio for Hamood, focused on software projects, full-stack development and systems. The site is source-first: semantic HTML, separate CSS, TypeScript compiled to browser JavaScript, inline SVG marks, and a small Node.js preview server. Cloudflare Pages builds the editable source into a separate `dist/` directory.

> This repository is an earlier portfolio copy. The canonical portfolio and active source are [hamood.uk](https://hamood.uk) and [fl33d/hamood-site](https://github.com/fl33d/hamood-site).

## Page

- **Hero:** centred introduction with the highlighted word cycling between `software`, `web apps` and `SaaS`.
- **About:** first-person overview of the user's interests and current learning focus.
- **Selected work:** Fleedfolio, with its description, technology marks, source and live links.
- **More projects:** FleedAI and Studeed.
- **Stack:** Frontend & UI, Backend & data, and Cloud & systems groups, limited to technologies represented in the user's current projects and setup.
- **Contact:** the Contact section uses `fleedx@proton.me` as a working `mailto:` link and links to GitHub for project enquiries. A personal mobile number is not published.

## Visual system and interactions

- Black, white and grey sections with the existing soft blurred lighting and glass navigation.
- Responsive 12-column grid aligned to the content inset and header container, including tablet and mobile widths.
- Section-specific scroll reveals, subtle grid movement and restrained blur transitions.
- Centred typewriter word, pointer-following cursor shape, selection-state morph, selection tracking, section-aware dock and scroll progress.
- Coloured inline SVG marks for the languages and tools shown, including a real Font Awesome Free GitHub brand SVG (`src/assets/github.svg`) with attribution in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
- GitHub source links keep their brand mark still; only the trailing arrow transitions to a paper plane on activation.
- The question-mark project placeholders remain placeholders; they are not presented as real product screenshots.
- Keyboard navigation, touch-device fallbacks and `prefers-reduced-motion` support.

## Run locally on CachyOS / Linux

Requires **Node.js 22.12 or newer** and npm. The tested build version is pinned in `.node-version`.

From the extracted project folder:

```fish
./setup.sh
```

The setup script checks the Node version, installs the pinned TypeScript dependency only when needed, runs checks, compiles the browser JavaScript, builds the Cloudflare Pages `dist/` output, regenerates the standalone preview and starts the local source server.

Open **http://127.0.0.1:5173**. Stop the server with **Ctrl+C**.

For later runs:

```fish
cd ~/Roadmap/hamood-site
npm run dev
```

## Build outputs

```fish
npm run check
npm run build
```

- `npm run build:pages` compiles TypeScript and writes the Cloudflare Pages site into `dist/`.
- `npm run build` also regenerates `preview.html` and `deploy/index.html` as optional standalone previews/fallback.
- `preview.html` is a self-contained browser preview.
- `deploy/index.html` is a self-contained fallback for hosts that require one uploaded HTML file. It is not the Cloudflare Pages deployment output.

The Cloudflare Pages output keeps separate files: `dist/index.html`, `dist/src/style.css`, `dist/src/generated/main.js`, and the other project assets.

## Cloudflare Pages

See [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md) for the exact Git-integrated build configuration, domain connection requirements and DNS safety checklist.

The production Pages project watches `main`, runs `npm run build:pages`, and publishes `dist/`; Node.js is pinned in `.node-version`.

## IONOS fallback

For a static upload to an IONOS Linux Webspace document root, use `deploy/index.html` only. See [DEPLOY-IONOS.md](DEPLOY-IONOS.md). The Cloudflare Pages route is preferred for Git-based automatic deployments.

## Source files

- `index.html` — page content and inline SVG marks.
- `src/style.css` — colours, grid, responsive layout, hover bubbles and transitions.
- `src/main.ts` — scroll, reveal, cursor, selection, dock and typewriter interactions.
- `src/generated/main.js` — compiled browser JavaScript.
- `src/assets/github.svg` — source GitHub SVG mark.
- `scripts/build-cloudflare.mjs` — creates the separate `dist/` output for Cloudflare Pages.
- `scripts/build-preview.mjs` — creates the standalone preview and IONOS fallback.
- `.node-version` — pins the Node.js build runtime.

## Checks

```fish
npm run check
npm run build
```
