<a id="readme-top"></a>

<div align="center">

<h1>Saad Mazhar: Portfolio</h1>

<p><strong>The personal site of Saad Mazhar: projects, experience, education, certifications, publications, events and a blog with its own editorial CMS.</strong></p>

<a href="https://github.com/saadmaz/Saad-Portfolio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/saadmaz/Saad-Portfolio/actions/workflows/ci.yml/badge.svg"></a>
<a href="https://www.saadmaz.com"><img alt="Website" src="https://img.shields.io/badge/site-saadmaz.com-374151?style=flat-square&labelColor=111827"></a>
<a href="https://github.com/saadmaz/Saad-Portfolio/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/saadmaz/Saad-Portfolio?style=flat-square&labelColor=111827&color=374151"></a>
<img alt="License" src="https://img.shields.io/badge/license-all%20rights%20reserved-374151?style=flat-square&labelColor=111827">

<br/>

<a href="#about">About</a> ·
<a href="#features">Features</a> ·
<a href="#architecture">Architecture</a> ·
<a href="#getting-started">Getting started</a> ·
<a href="#deployment">Deployment</a> ·
<a href="#documentation">Documentation</a>

</div>

---

<details>
<summary><strong>Table of contents</strong></summary>

1. [About](#about)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Tech stack](#tech-stack)
5. [Getting started](#getting-started)
6. [Configuration](#configuration)
7. [Project structure](#project-structure)
8. [Quality checks](#quality-checks)
9. [Deployment](#deployment)
10. [Documentation](#documentation)
11. [Releases and versioning](#releases-and-versioning)
12. [Contributing](#contributing)
13. [Security](#security)
14. [License](#license)

</details>

## About

Personal portfolio built with **React + TypeScript + Vite**, reading content from **Cloud Firestore**, deployed on **Cloudflare Pages**. Content is edited in a separate, private admin app (`Saad-Portfolio-Admin`); this repository is the public, read-only site.

| At a glance |                                           |
| ----------- | ----------------------------------------- |
| **Live**    | [saadmaz.com](https://www.saadmaz.com)    |
| **Status**  | Live, in active development               |
| **Owner**   | [Saad Mazhar](https://github.com/saadmaz) |

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Features

<table>
<tr><td width="50%" valign="top"><strong>Portfolio</strong><br/>Projects, experience, skills, education and schools, certifications and publications, each with a detail page.</td><td width="50%" valign="top"><strong>Blog</strong><br/>Posts, series and author pages, an RSS feed and blog sitemap, newsletters, and reactions.</td></tr>
<tr><td width="50%" valign="top"><strong>Editorial CMS</strong><br/>Statuses, scheduled publishing every 10 minutes, revisions, preview links, authors, series, redirects and SEO (see <a href="docs/editorial-cms.md">docs/editorial-cms.md</a>).</td><td width="50%" valign="top"><strong>Contact and subscribe</strong><br/>Validated, rate-limited contact form with a honeypot, stored server-side and emailed through Resend.</td></tr>
<tr><td width="50%" valign="top"><strong>Search engines and AI crawlers</strong><br/>Build-time prerendering, sitemaps, <code>robots.txt</code> and <code>llms.txt</code>.</td><td width="50%" valign="top"><strong>Privacy-friendly analytics</strong><br/>First-party tracking and a 404 log through <code>/api/track</code>, with salted identifiers.</td></tr>
</table>

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Architecture

```
browser ──read──▶ Firestore            (rules: public read of live content, admin-only write)
browser ──POST──▶ /api/contact ──▶ Firestore contact_messages + Resend email
browser ──POST──▶ /api/reactions, /api/track   (reactions, first-party analytics, 404 log)
CMS     ──POST──▶ /api/admin              (preview links, rebuilds, scheduler; admin token)
cron    ──POST──▶ /api/cron/publish-scheduled   (scheduled publishing; workers/scheduler, every 10 min)
crawler ──GET───▶ /rss.xml, /sitemaps/blog.xml  (live, via /api/feed)
```

The blog's editorial CMS (statuses, scheduling, revisions, previews, authors,
series, redirects, SEO) is documented in **[docs/editorial-cms.md](docs/editorial-cms.md)**:
architecture, data model, API, environment variables, deployment order and tests.

- **Reads** go straight from the browser to Firestore through one typed layer:
  `lib/firestore.ts` (helpers) → `services/*` (queries) → `hooks/*` (TanStack Query).
  Errors propagate to React Query (`isError`); nothing silently returns `[]`.
- **Writes** from the public site happen only through `server/contact.ts`, which
  validates input, rate-limits per IP, filters bots with a honeypot, and stores
  the message with server credentials. Firestore rules deny client-side creates.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Tech stack

| Layer         | Technology                                            |
| ------------- | ----------------------------------------------------- |
| UI            | React 18, TypeScript (strict), Tailwind, shadcn/ui    |
| Motion        | Framer Motion (`LazyMotion`)                          |
| Data          | TanStack Query v5 over the Firestore web SDK          |
| SEO           | react-helmet-async + build-time prerender/sitemap     |
| Contact form  | Pages Function → Firestore (service account) + Resend |
| Quality gates | ESLint (+ jsx-a11y), Vitest, Prettier, husky          |

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Getting started

Requires Node.js 20+.

```bash
cd frontend
npm install                  # also installs the git pre-commit hook
cp .env.example .env         # fill in the VITE_FIREBASE_* values
npm run dev                  # http://localhost:8080
```

The API needs the Pages Functions runtime; run `npm run build && npm run pages:dev`
(Wrangler) to exercise it locally.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Configuration

Every variable is listed in `frontend/.env.example`. Set them locally in `frontend/.env` and in production under Cloudflare Pages → Settings.

| Group                    | Variables                                                                                 | Where                      |
| ------------------------ | ----------------------------------------------------------------------------------------- | -------------------------- |
| Firebase web app         | `VITE_FIREBASE_*`                                                                         | Browser (public by design) |
| Firebase service account | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`                    | Server only                |
| Email                    | `RESEND_API_KEY`, `TO_EMAIL`, `FROM_EMAIL`                                                | Server only                |
| CMS and admin            | `ADMIN_EMAIL`, `ADMIN_ORIGINS`, `PREVIEW_SECRET`, `CRON_SECRET`, `DEPLOY_HOOK_URL`        | Server only                |
| Analytics and reactions  | `ANALYTICS_SALT`, `REACTIONS_SALT`, `SUBSCRIBE_SECRET`, `GA4_PROPERTY_ID`, `GSC_SITE_URL` | Server only                |
| Site                     | `PUBLIC_SITE_URL`                                                                         | Server only                |

Server-only values must never be prefixed with `VITE_`.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Project structure

```
frontend/
├── functions/                # Cloudflare Pages Functions: _middleware.ts + api/* routes
├── server/                   # Handlers behind them (+ tests), Firestore REST client in _lib/
├── scripts/
│   ├── prerender.mjs         # Static HTML + sitemaps for crawlers (post-build)
│   └── check-csp.mjs         # Fails the build if an inline script isn't CSP-hashed
├── public/                   # Static assets, robots.txt, llms.txt
└── src/
    ├── app/                  # main.tsx, App.tsx (providers), routes.tsx, global CSS
    ├── components/
    │   ├── layout/           # Header, Footer, Layout
    │   ├── sections/         # Home-page sections (one folder each)
    │   ├── ui/               # shadcn/ui primitives actually in use
    │   └── …                 # blog/, education/, projects/, SEO, ErrorBoundary
    ├── hooks/                # useProjects, useBlog, useContent, useTheme, …
    ├── lib/                  # firebase, firestore helpers, queryKeys, seo-content, utils
    ├── pages/                # Lazy-loaded routes
    ├── services/             # Read-only Firestore queries + contact client
    └── types/                # Domain models
```

Outside `frontend/`: `workers/scheduler/` (the cron Worker for scheduled publishing), `database/firebase/` (Firestore indexes), `firestore.rules` and `storage.rules` at the root, and `docs/`.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Quality checks

| Script               | What it does                                      |
| -------------------- | ------------------------------------------------- |
| `npm run dev`        | Vite dev server                                   |
| `npm run build`      | Production build → prerender → CSP check          |
| `npm run typecheck`  | Strict `tsc` for app, API and tooling projects    |
| `npm run lint`       | ESLint, zero warnings allowed                     |
| `npm test`           | Vitest unit tests                                 |
| `npm run format`     | Prettier (also applied to staged files on commit) |
| `npm run test:rules` | Firestore rules tests against the emulator        |

CI (`.github/workflows/ci.yml`) runs typecheck → lint → test → build on every push and PR to `main`.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Deployment

**Cloudflare Pages project:** Root directory `frontend`, Build command `npm run build`,
Build output `dist`, Node 24 (`NODE_VERSION=24`). `frontend/wrangler.toml` enables `nodejs_compat`.
Routing lives in `frontend/functions/_middleware.ts`; security headers and the CSP in
`frontend/src/lib/security-headers.js` (written to `dist/_headers` at build).

Variables and secrets (Pages → Settings): every key in `frontend/.env.example`.
The `FIREBASE_*` service-account values and `RESEND_API_KEY` are server-only -
never prefix them with `VITE_`.

**Firebase rules and indexes** are deployed separately:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

> Deploy the site **before** the rules whenever both change: the rules deny
> client-side contact writes, which older site builds relied on, and only allow
> public reads of published blog posts, which older builds' slug lookup didn't filter on.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Documentation

| Document                                       | What it covers                                                                                 |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [docs/editorial-cms.md](docs/editorial-cms.md) | The blog CMS: architecture, data model, API, environment variables, deployment order and tests |
| [docs/brand/](docs/brand)                      | Logo marks                                                                                     |

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Releases and versioning

The site deploys continuously from `main`; there are no tagged releases. Notable changes are visible in the [commit history](https://github.com/saadmaz/Saad-Portfolio/commits/main).

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Contributing

This is a personal site. Issues pointing out bugs or broken links are welcome; pull requests are not expected. Work happens on short-lived branches merged into `main` once CI passes.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## Security

- Never commit `serviceAccountKey.json` or `.env` files (both are git-ignored).
- The CSP allows exactly one inline script (the gtag snippet in `index.html`) by
  SHA-256 hash. If you change it, `npm run build` fails and prints the new hash
  to paste into `frontend/src/lib/security-headers.js`.
- Report a security problem privately to Saad Mazhar through [saadmaz.com](https://www.saadmaz.com/contact), not in a public issue.

<p align="right"><a href="#readme-top">Back to top ↑</a></p>

## License

Copyright © 2026 Saad Mazhar. All rights reserved. The source is visible for reference; no permission is granted to reuse the code, content or design.
