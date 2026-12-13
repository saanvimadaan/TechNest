# Architecture & code review notes

## Decisions
1. **Vite over CRA** – fast, maintained, native ESM, simple env handling.
2. **Context + reducer, no Redux** – state is small; each context has one concern.
3. **Services layer** – components never touch `fetch` or `localStorage` directly, so tests mock one place.
4. **`viteEnv.js` wrapper** – `import.meta` is not valid in Jest/Babel; Jest maps this module to a mock.
5. **Static JSON "API"** – lets the app demonstrate real `fetch` + loading/error states with no backend.

## Review checklist (done)
- [x] ESLint clean, hooks rules enforced
- [x] Error boundary around routes; 404 route
- [x] Loading, error + retry, and empty states for every data view
- [x] Accessible forms (labels, `aria-invalid`, `role=alert`, radiogroup, stepper `aria-current`)
- [x] No secrets in client env; feature flag for the dashboard
- [x] Coverage thresholds in `jest.config.cjs` (currently ~91% statements)

## Bugs found by tests while building
- Shop: a stale debounced search re-wrote the URL after "Clear filters" → fixed with a `lastPushed` ref.
- Cart: catalogue failure left a blank page → now shows `ErrorState` with retry.
- Breadcrumb inherited the header `nav` flex style → now a `div role="navigation"`.

## Known limits / next steps
- Demo auth only; real backend needed for production.
- `loading.html` splash from the original site was not ported.
- Ideas: React Query for caching, Playwright E2E, i18n.
