// Generates public/api/products.json from the original data.js catalog.
// Usage: node scripts/generate-products.mjs <path-to-data.js>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';

const src = process.argv[2];
if (!src) { console.error('Pass the path to data.js'); process.exit(1); }
const code = readFileSync(src, 'utf8') + '\n;globalThis.__products = products;';
const ctx = {}; vm.createContext(ctx); vm.runInContext(code, ctx);
const products = ctx.__products.map((p) => ({
  ...p,
  photo: p.photo.startsWith('http') ? p.photo : `/images/${p.photo}`,
  photos: p.photos.map((x) => (x.startsWith('http') ? x : `/images/${x}`)),
}));
mkdirSync('public/api', { recursive: true });
writeFileSync('public/api/products.json', JSON.stringify({ count: products.length, products }, null, 2));
console.log(`Wrote ${products.length} products`);
