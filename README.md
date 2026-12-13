# TechNest — React Edition

A production-style React rebuild of the TechNest e-commerce demo (originally vanilla HTML/CSS/JS).
Shop, product pages, 4-step checkout, accounts and orders, support tickets, and a tested analytics **dashboard**.

**Stack:** Vite · React 18 · React Router 6 · Context API + `useReducer` · Jest + React Testing Library · ESLint · GitHub Actions

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # 134 tests
npm run test:coverage
npm run lint
npm run build && npm run preview
```

## Scripts

| Script | What it does |
|---|---|
| `dev` / `build` / `preview` | Vite dev server, production build, serve the build |
| `test`, `test:watch`, `test:coverage` | Jest + RTL (coverage thresholds enforced) |
| `lint` | ESLint (react + react-hooks rules) |
| `generate:products` | Regenerates `public/api/products.json` |
| `verify` | lint + test + build (what CI runs) |

## Folder structure

```
src/
  components/      reusable UI (ProductCard, Header, checkout/*, dashboard/*)
  context/         Theme, Toast, Products, Auth, Wishlist, Cart providers
  hooks/           useDebounce, useCountdown, useDocumentTitle, useProductActions
  pages/           route components (lazy-loaded except Home)
  services/        api (fetch), auth, orders, storage
  utils/           pure functions: format, pricing, validators, dashboardMetrics
  config/          env parsing (import.meta.env wrapper)
  __tests__/       unit / components / integration
public/api/products.json   the "REST API" (36 products)
```

## Syllabus coverage

| Topic | Where |
|---|---|
| JSX, hooks, routing | `src/pages`, `src/App.jsx`, `src/hooks` |
| State management | `src/context` (Cart uses `useReducer`) |
| Forms + validation | `utils/validators.js`, `pages/Login`, `Contact`, `Cart` |
| REST integration (loading / error / empty) | `services/api.js`, `components/AsyncStates.jsx` |
| Unit / integration / UI tests | `src/__tests__` |
| Memoization | `React.memo`, `useMemo`, `useCallback` — see `docs/PERFORMANCE.md` |
| Lazy loading & code splitting | `React.lazy` routes, `manualChunks`, `loading="lazy"` images |
| Re-render understanding | isolated countdown timer, render-count test in `ProductCard.test.jsx` |
| Mini project: tested dashboard set | `components/dashboard/*`, `pages/Dashboard.jsx` |
| Env vars & production config | `.env.*`, `src/config/env.js` |
| Build & deploy | `vercel.json`, `netlify.toml`, `.github/workflows/ci.yml` |
| Code review & polish | `docs/ARCHITECTURE.md` |

## Environment variables

Only `VITE_`-prefixed variables reach the browser. Never put secrets in them.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_APP_NAME` | TechNest | Brand name / document title |
| `VITE_API_BASE_URL` | `` | Prefix for API calls (empty = same origin) |
| `VITE_API_LATENCY_MS` | 0 (dev: 400) | Simulated network latency |
| `VITE_ADD_DELAY_MS` | 600 | "Add to cart" demo delay |
| `VITE_FREE_SHIPPING_THRESHOLD` | 4999 | Free shipping above this (₹) |
| `VITE_SHIPPING_COST` | 199 | Flat shipping (₹) |
| `VITE_CONTACT_ENDPOINT` | `` | POST target for contact form (optional) |
| `VITE_ENABLE_DASHBOARD` | true | Feature flag for `/dashboard` |

Copy `.env.example` to `.env.local` to override.

## Deploy

**Vercel:** push to GitHub → *Add New Project* → import the repo → framework **Vite** (auto-detected) → Deploy. `vercel.json` handles SPA rewrites and long-term asset caching.

**Netlify:** push to GitHub → *Add new site → Import from Git* → build `npm run build`, publish `dist`. `netlify.toml` provides the SPA redirect.

Set environment variables in the host's dashboard (Project Settings → Environment Variables), then redeploy.

## GitHub

```bash
git init && git add . && git commit -m "TechNest React"
git branch -M main
git remote add origin https://github.com/<you>/technest-react.git
git push -u origin main
```
CI (`.github/workflows/ci.yml`) runs lint → test → build on every push and PR.

## Notes

- Authentication is a **client-side demo** (salted, iterated SHA-256 in localStorage). A real app needs a server.
- Product photos use Unsplash and fonts use Google Fonts, so they need internet.
- Demo promo codes: `NEST10`, `WELCOME5`, `TECH15`.
