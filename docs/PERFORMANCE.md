# Performance notes

## Memoization
- `ProductCard`, `ProductGrid`, `CartLine`, `StatCard`, `BarChart`, `DataTable`, `CategoryFilter`, `DealCountdown`, `HeroMarquee` are wrapped in `React.memo`.
- Handlers passed to them are stable (`useCallback`), derived data uses `useMemo` (filtering/sorting in Shop, metrics in Dashboard).
- Proof: `ProductCard.test.jsx` counts renders and asserts an unrelated parent re-render does not re-render the card.

## Re-render control
- The 1-second deal timer lives in its own component, so ticking never re-renders the page.
- Context values are memoized; Cart state is a reducer, so updates are predictable.
- Search input is debounced (`useDebounce`) and synced to the URL once, avoiding a re-filter per keystroke.

## Lazy loading & code splitting
- Every route except Home is `React.lazy` + `Suspense`.
- `manualChunks` separates `react-vendor` and `router` so they cache across deploys.
- Images use `loading="lazy"`; the 1.7 MB hero PNG became a 62 KB WebP.

## Build output (approx., gzip)
| Chunk | Size |
|---|---|
| react-vendor | 45 kB |
| index (app shell + Home) | 14 kB |
| Cart (checkout) | 8.7 kB |
| Dashboard | ~3 kB |

Measure yourself with the React DevTools Profiler ("Highlight updates") and `npm run build`.
