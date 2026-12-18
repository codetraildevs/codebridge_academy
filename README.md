# CodeBridge Academy — Software Career Training

<div align="center">

[![Deploy to VPS](https://github.com/codetraildevs/codebridge_academy/actions/workflows/deploy.yml/badge.svg)](https://github.com/codetraildevs/codebridge_academy/actions/workflows/deploy.yml)
[![Lighthouse CI](https://github.com/codetraildevs/codebridge_academy/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/codetraildevs/codebridge_academy/actions/workflows/lighthouse.yml)
[![Playwright Tests](https://github.com/codetraildevs/codebridge_academy/actions/workflows/tests.yml/badge.svg)](https://github.com/codetraildevs/codebridge_academy/actions/workflows/tests.yml)

</div>

CodeBridge Academy is a modern, high-performance web platform for a software training academy in Kigali, Rwanda. The site is optimized for production with Netlify features, high-performance image delivery, and a fully accessible design.

## Features

- **Modern UI/UX**: Built with a tech-forward design system using Poppins (headings) and Inter (body) fonts.
- **Dynamic Theming**: Support for Light and Dark modes with automatic persistence across pages.
- **Certificate Verification**: A dedicated portal to verify the authenticity of student credentials using a `students.json` database.
- **Performance Optimized**:
  - Netlify Image CDN for fast, responsive image delivery.
  - Aggressive caching strategies in `netlify.toml`.
  - PWA support via `manifest.json`.
- **Accessibility**: ARIA-compliant components, logical heading hierarchy, and refined keyboard navigation focus styles.

## Tech Stack

- **Frontend**: HTML5, Vanilla CSS3, JavaScript (ES6+)
- **Icons**: FontAwesome 6.5.1
- **Icons & Branding**: Custom SVG Vector Branding
- **Hosting/Infrastructure**: Netlify (CDN, Forms, Image Optimization)

## Project Structure

```
/
├── index.html              # Main landing page
├── verify.html             # Certificate verification portal
├── sw.js                   # Service Worker (PWA)
├── manifest.json           # PWA manifest
├── netlify.toml            # Netlify deployment config
├── .gitignore
├── README.md
│
├── css/
│   ├── style.css           # Main stylesheet (design system)
│   └── verify.css          # Verification page styles
│
├── js/
│   ├── script.js           # Landing page interactions
│   └── verify.js           # Certificate verification logic
│
├── data/
│   ├── students.json       # Student records database
│   └── canva_students.csv  # Student data export
│
├── assets/images/
│   ├── codebridge_academy_logo.svg   # Brand logo
│   ├── update_logo.webp                  # Favicon / PWA icon (WebP)
│   ├── about_section.webp             # About section image
│   ├── hero_section.png              # Hero section image
│   ├── logo.png                      # Legacy logo
│   └── updated_logo.jpeg             # Alternate logo
│
├── docs/
│   ├── project_docs.md     # Detailed project documentation
│   └── readme.txt          # Original build requirements
│
└── qr_codes/               # Scannable QR codes for certificate verification
```

## QR Certificate Codes

The `qr_codes/` directory contains scannable QR code images (300×300 px PNGs) used for certificate verification. Each QR code encodes a direct link to the verification portal with the student's certificate ID pre-filled.

### Naming Convention

```
qr_codes/CBA-2026-XXX.png
```

- `CBA` — CodeBridge Academy prefix
- `2026` — Cohort year
- `XXX` — Sequential student number (001–030)

**Example:** Scanning `qr_codes/CBA-2026-015.png` directs the user to `verify.html?id=CBA-2026-015`, which looks up the corresponding student record in `data/students.json`.

### Usage

- **Physical distribution:** Print the QR codes on certificates, badges, or completion letters.
- **Digital distribution:** Link directly to `https://codebridgecademy.com/verify.html?id=CBA-2026-XXX`.
- The verification portal validates the ID against the student database and displays the credential details.

## Key Pages

- `index.html`: Main landing page with programs, audience details, and a multi-step registration form.
- `verify.html`: Certificate verification portal that fetches and displays student records dynamically from `data/students.json`.

## Local Development

To run the project locally:
1. Use a local server (e.g., Live Server in VS Code).
2. Assets will automatically fall back to local versions if the Netlify CDN is not available.

## CI/CD Pipeline

### Production deployment

Pushes to `main` run the website and certificate verification tests. After they pass, GitHub Actions fast-forwards the VPS checkout to the tested commit, deploys the Supabase verifier, and checks the public verifier and homepage. The workflow also supports manual runs on the production branch. See the [production deployment guide](docs/vps-deployment-guide.md) for the repository secrets, SSH keys and initial VPS checkout.

### Lighthouse CI (performance budget)

Triggered on every push and pull request to `main`, this workflow audits the site against a performance budget:

- Runs Lighthouse in headless Chrome against the live site
- Checks metrics against thresholds defined in `lighthouse-budget.json`:
  - **FCP** ≤ 3.5s &nbsp;|&nbsp; **LCP** ≤ 7.0s &nbsp;|&nbsp; **TBT** ≤ 3.0s
  - **CLS** ≤ 0.1 &nbsp;|&nbsp; **SI** ≤ 5.5s &nbsp;|&nbsp; **TTI** ≤ 7.0s
  - **Total resources** ≤ 900 KB &nbsp;|&nbsp; **Images** ≤ 400 KB
- Fails the workflow if budgets are exceeded (prevents performance regressions)
- Uploads the full Lighthouse report as a build artifact

### Run audits locally

```bash
# Full mobile audit with budget check
npm run perf:audit

# Desktop audit
npm run lighthouse:desktop

# Mobile a11y/UX checklist audit against the live site
npm run audit:live

# Same checklist against a locally built site (dev server on :8080)
npm run audit:local
```

The checklist audit (`scripts/audit-live.js`) verifies all 17 items at a
375px viewport — mobile UX (overflow, hero overlap, banner dismissal,
44px tap targets), accessibility (alt attributes, button labels,
reduced-motion support, image sizing, lazy loading), and SEO/content
(meta description, JSON-LD Organization + Course schema, OG/twitter
cards, heading structure, testimonials, local keywords + map, CTAs).
Exit code is 0 only when every hard check passes, so it can gate CI.

> **Note:** Start a local server first — e.g. `npx serve -p 8080` or VS Code Live Server — since Lighthouse targets `http://localhost:8080/`.

## Hosting

Production is served by Nginx on the VPS (see the [deployment guide](docs/vps-deployment-guide.md)).
`docs/nginx-codebridge.conf` holds the directives for that server block: security headers,
the www-to-apex redirect, the branded 404 page, and rules that keep repository files private.
`netlify.toml` only applies to the Netlify backup.

### Promotion banner

The announcement bar at the top of the homepage carries the `hidden` attribute between
promotions. To run a new one, update its text in `index.src.html` and the deadline in
`js/script.js` (`startCountdown`), remove `hidden`, and run `npm run build`. The banner hides
itself automatically once the deadline passes.

### Netlify backup

The project is also configured for deployment on **Netlify** (for redundancy/backup):
- `netlify.toml` handles build configuration and caching headers
- Netlify Forms handle form submissions automatically
- Images are served through Netlify Image CDN for optimized delivery

---
© 2026 CodeBridge Academy. Bridging learning to real software careers.
