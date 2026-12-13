# Vela — AI provider platform template

A complete AI-model-platform front end: marketing site, model catalogue,
playground, developer console and auth. Built as an **application**, not a
brochure site: real navigation, filters, dialogs, tables, streaming chat.

Built with **React 18 + TypeScript + Vite**, styled with **Tailwind CSS v4** and
**shadcn/ui** (new-york style) on Radix primitives. Icons: [Lucide](https://lucide.dev)
(open source, MIT) everywhere — no emoji, no icon fonts.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production bundle in dist/
npm run typecheck
```

## Screenshots

Captured from the production build at 1440×900 (desktop) and 390×844 (mobile).
Regenerate them with `npm run screenshots` (see `scripts/screenshots.mjs`).

### Landing page
![Landing page](docs/screenshots/landing.png)

### Model marketplace
![Model marketplace](docs/screenshots/models.png)

### Model details
![Model details](docs/screenshots/model-detail.png)

### Playground
![Playground](docs/screenshots/playground.png)

### API documentation
![API documentation](docs/screenshots/docs.png)

### Pricing
![Pricing](docs/screenshots/pricing.png)

### Dashboard overview
![Dashboard overview](docs/screenshots/dashboard.png)

### API keys
![API keys](docs/screenshots/api-keys.png)

### Usage & analytics
![Usage and analytics](docs/screenshots/usage.png)

### Billing
![Billing](docs/screenshots/billing.png)

### Settings
![Settings](docs/screenshots/settings.png)

### Authentication
<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Sign in" width="49%" />
  <img src="docs/screenshots/sign-up.png" alt="Sign up" width="49%" />
</p>

### Mobile

<p align="center">
  <img src="docs/screenshots/landing-mobile.png" alt="Landing on mobile" width="24%" />
  <img src="docs/screenshots/models-mobile.png" alt="Models on mobile" width="24%" />
  <img src="docs/screenshots/dashboard-mobile.png" alt="Dashboard on mobile" width="24%" />
  <img src="docs/screenshots/playground-mobile.png" alt="Playground on mobile" width="24%" />
</p>

## Pages

| Route | Description |
| --- | --- |
| `/` | Landing page: hero with console mock, feature grid, model snapshot, metrics, code sample, testimonials, trust badges, CTA |
| `/models` | Marketplace: search, creator/category filters, price slider, five sort orders, grid and list views, mobile filter sheet |
| `/models/:slug` | Model detail: tabs (overview, pricing, capabilities, examples), benchmark bars, specs, pricing and related models |
| `/pricing` | Plans with monthly/annual toggle, full model price table and an FAQ accordion |
| `/docs` | API documentation: searchable sidebar, scroll-spy, language tabs, parameter tables, error reference |
| `/playground` | Full-height playground: model picker, sliders, streaming simulated replies, stop, feedback, request preview |
| `/dashboard` | Console overview: KPIs, traffic chart, activity feed, usage by model, API keys, request log |
| `/dashboard/keys` | API keys: environment filter, create dialog with one-time secret, reveal, copy, revoke |
| `/dashboard/usage` | Analytics: metric switcher, area chart, spend donut, status chart, filterable request log |
| `/dashboard/billing` | Billing: plan, spend limit, invoices, payment method |
| `/dashboard/settings` | Settings: workspace, profile, members, preferences, danger zone |
| `/login`, `/signup` | Split-screen auth with validation and a marketing panel |

Unknown routes redirect to `/`. Every route is code-split with `React.lazy`.

## Architecture

```
src/
  components/
    ui/            shadcn/ui primitives (button, card, dialog, tabs, select,
                   dropdown-menu, sheet, command, slider, switch, badge,
                   avatar, progress, tooltip, accordion, sonner, skeleton…)
    layout/        MarketingLayout (marketing + dashboard shells), AuthLayout
    product.tsx    product-shaped wrappers (PageHeader, StatCard, SectionHead, CodeBlock)
    Chart.tsx      dependency-free SVG chart, sparkline, donut, legend
  data/            typed fixtures: models, dashboard, docs
  lib/
    utils.ts       cn() + formatting helpers
    hooks.tsx      ThemeProvider, useToast, useMediaQuery, useHotkey, …
  pages/           one module per route
  styles/
    globals.css    Tailwind v4 entry + shadcn theme tokens (light & dark)
components.json    shadcn CLI config
scripts/
  render-audit.mjs Renders every route with jsdom and reports failures
```

## Design direction

Neutral-first chrome: colour only communicates action or meaning. Hierarchy is
built from surfaces before shadows, and light/dark are authored from the same
semantic tokens (`.dark` class on `<html>`, persisted in `localStorage`,
applied before first paint). The brand hue (`--brand`) is a warm cherry used for
emphasis; primary actions stay monochrome.

## Responsive

Real re-composition rather than shrinking: the marketing nav becomes a sheet,
the dashboard sidebar an overlay, catalogue filters move into a sheet, tables
scroll inside their own container, the playground stacks its parameter panel,
and docs navigation collapses from three columns to one. Checked at 380px
(mobile pane), 960px (laptop) and 1440px (desktop); no page overflows
horizontally.

## Quality checks run

- `tsc --noEmit` clean (strict mode)
- `vite build` succeeds; all routes code-split
- `node scripts/render-audit.mjs` → 13/13 routes render with content
- Contrast checked for text tokens in both themes (AA target)

## Notes

- All data is fictional fixture data in `src/data`; replace it with your API.
- The playground simulates responses locally (streaming included) so the
  interaction can be evaluated without a backend.
- Add more shadcn components with `npx shadcn@latest add <component>`.
