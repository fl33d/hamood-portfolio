# Deploy hamood.uk with Cloudflare Pages

This repository is a source-first static site. The editable page is kept in HTML, CSS, TypeScript and SVG files. Cloudflare Pages builds those files into `dist/`; the site is not deployed as a single-file HTML export.

## Cloudflare Pages build settings

Use these settings when creating the Git-integrated Pages project:

| Setting | Value |
| --- | --- |
| Project name | `hamood-portfolio` (or another available name) |
| Production branch | `main` |
| Framework preset | `None` |
| Root directory | `/` (repository root; leave blank if the dashboard uses blank for root) |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |
| Node.js version | `22.16.0` (also pinned in `.node-version`) |

The project has no runtime dependencies. TypeScript is a pinned development dependency and Cloudflare installs it during the build. The Pages build copies the source HTML, stylesheet, compiled browser JavaScript, SVG assets, security headers, `robots.txt` and sitemap into `dist/`. The editable TypeScript source remains in the repository and is not published as a public `.ts` asset.

## Git-integrated setup

1. Create an empty GitHub repository named `hamood-site` under the account that owns the portfolio. Do not put this in the Fleedfolio product repository; it is a separate personal site.
2. Push the contents of this project folder to the repository's `main` branch.
3. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git** and authorize the GitHub account/repository.
4. Apply the build settings in the table above and deploy.
5. Confirm the generated `*.pages.dev` preview loads the complete page, styles, SVGs and interactions before connecting the custom domain.

Git integration is recommended because every push to `main` can trigger a production build, while other branches can receive preview deployments. Choose Git integration when creating the project: Cloudflare documents that a Direct Upload Pages project cannot later be converted to a Git-integrated Pages project.

## Connect hamood.uk

The apex domain `hamood.uk` must first be added as a Cloudflare zone. Cloudflare Pages' custom-domain setup for an apex domain requires the domain's nameservers to point to Cloudflare.

1. Add `hamood.uk` as a website/zone in the same Cloudflare account as the Pages project.
2. Review the DNS records Cloudflare discovers. Preserve any existing MX, SPF, DKIM, DMARC, verification and other service records that are still needed. Do not delete mail records just to make the website work.
3. At IONOS, change the domain's nameservers to the exact Cloudflare-assigned pair shown for the new zone. Do not use nameservers from another zone.
4. Wait for Cloudflare to mark the zone active and verify that required DNS records are present.
5. In the Pages project, open **Custom domains → Set up a domain**, enter `hamood.uk`, and complete the checks.
6. Verify `https://hamood.uk` and `https://www.hamood.uk` only if you also choose to add the `www` hostname and redirect it.

Do not change nameservers until the DNS import has been reviewed. A nameserver switch changes the authoritative DNS for the entire domain, not only the website. If you use domain email or other services, their records must exist in Cloudflare before switching.

## Local verification

```bash
npm install
npm run check
npm run build:pages
```

The deployable Pages output is `dist/`. To preview it locally with Node.js:

```bash
npx wrangler pages dev dist
```

This local preview command requires Wrangler; it is not a runtime dependency of the site.

## Current account setup status

The available Cloudflare integration currently lists `fleed.app` and `fleed.online`; it does not list `hamood.uk`. The available GitHub account has no separate `hamood-site` repository yet. The Pages build is prepared in this project, but the GitHub repository creation, Cloudflare GitHub authorization, Cloudflare zone onboarding and IONOS nameserver change still need account-level access.
