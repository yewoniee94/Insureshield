# InsureShield marketing hero concepts

Public design demonstration with Original and concepts A-G. This is a static
snapshot with editable hero enhancements, not the production InsureShield website.
Pricing, AI assistance, and store scans are illustrative. No real quotes,
insurance purchases, or claims are processed. Production scripts and outbound
API calls are blocked by the page's Content Security Policy.

## Local preview

Run `node serve.mjs`, then open
<http://localhost:4173/us/en/shipping-insurance.html>.
Use the Hero concepts bar at the top to compare options.

## Public preview

The GitHub Actions workflow builds and deploys to GitHub Pages on pushes to `main`.
In repository Settings > Pages, select **GitHub Actions** as the source.

Preview: <https://yewoniee94.github.io/Insureshield/us/en/shipping-insurance.html>.

`node build-pages.mjs` generates `_site` with the repository-specific asset prefix;
local source paths stay unchanged. No package installation is required.

## Editing

- `hero-options/hero-options.js`: options, copy, and demo interactions.
- `hero-options/hero-options.css`: concept styles.
- `assets/insureshield/`: prebuilt application, fonts, and graphic assets.
- `index.html`: application shell.

UPS and InsureShield names and assets remain the property of their respective
owners. This repository does not grant additional rights to those assets.
