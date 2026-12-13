import { env } from '../config/env';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (!ms) return resolve();
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

async function getJSON(path, { signal } = {}) {
  await sleep(env.apiLatencyMs, signal);
  let res;
  try {
    res = await fetch(`${env.apiBaseUrl}${path}`, { signal, headers: { Accept: 'application/json' } });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Network error — please check your connection and try again.');
  }
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status);
  try {
    return await res.json();
  } catch {
    throw new ApiError('The server returned an unreadable response.');
  }
}

/** GET /api/products.json → Product[] */
export async function fetchProducts(opts) {
  const data = await getJSON('/api/products.json', opts);
  const list = Array.isArray(data) ? data : data?.products;
  if (!Array.isArray(list)) throw new ApiError('Unexpected response shape from products API.');
  return list;
}

/** POST a contact message to an optional external endpoint (env.contactEndpoint). */
export async function postContactMessage(payload) {
  if (!env.contactEndpoint) return { delivered: false };
  const res = await fetch(env.contactEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new ApiError(`Could not send message (${res.status})`, res.status);
  return { delivered: true };
}
