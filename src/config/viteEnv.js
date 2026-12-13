// Thin wrapper so the rest of the app never touches import.meta directly.
// Jest maps this module to src/__mocks__/viteEnv.js (import.meta is Vite-only).
export default import.meta.env;
