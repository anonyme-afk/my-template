# Customize the template

Everything is token-driven so a new site can adopt it without touching layout code.

## 1. Brand and copy

Edit **`src/config/site.ts`**: name, wordmark, tagline, description, company,
API base URL, support email. The header, footer, auth panel and docs read from it.

## 2. Colors and theme

Edit **`src/styles/globals.css`**:

- `:root` holds the light theme, `.dark` the dark theme.
- shadcn roles (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--ring`…) drive every component.
- Product semantics (`--brand`, `--success`, `--chart-1`…) are used for meaning, not decoration.

To follow a different base palette, regenerate the tokens with the shadcn
CLI and keep the same role names:

```bash
npx shadcn@latest init     # or edit the variables by hand
```

## 3. Typography

Fonts are self-hosted (`@fontsource-variable/inter`, `jetbrains-mono`). Swap the
imports in `src/main.tsx` and update `--font-sans` / `--font-mono` in
`@theme inline` inside `globals.css`.

## 4. Radius, spacing, density

`--radius` in `globals.css` controls every rounded corner (shadcn maps
`--radius-sm|md|lg|xl` from it). Section spacing is plain Tailwind utilities, so
adjust per page if you need a denser or airier rhythm.

## 5. Navigation and routes

- Marketing nav and footer columns: `src/config/site.ts`.
- Routes: `src/App.tsx` (all pages are lazy-loaded).
- Console sidebar: `PRIMARY_NAV` / `DEV_NAV` in `src/components/layout/MarketingLayout.tsx`.

## 6. Content and data

All fixtures are typed and isolated in `src/data/`:

| File | Contents |
| --- | --- |
| `models.ts` | Model catalogue (pricing, context, modalities, benchmarks) |
| `dashboard.ts` | API keys, 30-day usage series, invoices, team, activity, request logs |
| `docs.ts` | Documentation navigation, code samples, parameter tables |

Replace them with your API responses and keep the exported types.

## 7. Components

Reusable pieces live in `src/components/ui/` (shadcn primitives, owned by this
repo) and `src/components/product.tsx` (product-shaped wrappers: `PageHeader`,
`StatCard`, `SectionHead`, `CodeBlock`). Add more primitives with:

```bash
npx shadcn@latest add table
```

## 8. Icons

All icons come from `lucide-react` (MIT). Import only what a page uses.

## 9. Checking your changes

```bash
npm run typecheck
npm run build
node scripts/render-audit.mjs   # renders all 13 routes headlessly
```
