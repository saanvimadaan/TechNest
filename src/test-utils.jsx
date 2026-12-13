import { render } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import AppProviders from './context/AppProviders';
import App from './App';

const mk = (id, cat, catLabel, name, price, old, rating, reviews, extra = {}) => ({
  id, name, cat, catLabel, price, old, rating, reviews,
  photo: `/images/${id}.jpg`, photos: [`/images/${id}.jpg`, `/images/${id}-2.jpg`],
  badge: extra.badge || null, badgeType: 'coral',
  tagline: `${name} tagline`, desc: `${name} description text`,
  specs: [['Display', 'OLED'], ['Battery', '24h']], stock: true,
});

/** Small deterministic catalogue used by every test. */
export const PRODUCTS = [
  mk('phone-a', 'phones', 'Phones', 'Alpha Phone', 100000, 120000, 4.9, 800, { badge: 'Trending' }),
  mk('phone-b', 'phones', 'Phones', 'Beta Phone', 30000, null, 4.5, 300),
  mk('audio-a', 'audio', 'Audio', 'Gamma Headphones', 25000, 30000, 4.8, 950),
  mk('audio-b', 'audio', 'Audio', 'Delta Earbuds', 8000, 10000, 4.6, 400),
  mk('game-a', 'gaming', 'Gaming', 'Epsilon Console', 50000, 55000, 4.7, 1200),
  mk('wear-a', 'wearables', 'Wearables', 'Zeta Watch', 4000, null, 4.2, 150),
];

export function mockProductsApi(products = PRODUCTS, { status = 200, fail = false } = {}) {
  global.fetch = jest.fn(() =>
    fail
      ? Promise.reject(new TypeError('Failed to fetch'))
      : Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve({ count: products.length, products }) }),
  );
  return global.fetch;
}

/** A fetch whose response you release manually — lets tests observe the loading state. */
export function mockDeferredProductsApi(products = PRODUCTS) {
  let release;
  global.fetch = jest.fn(
    () => new Promise((resolve) => {
      release = () => resolve({ ok: true, status: 200, json: () => Promise.resolve({ products }) });
    }),
  );
  return { release: () => release() };
}

export function LocationDisplay() {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{pathname + search}</div>;
}

/** Render any component inside Router + every provider. */
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppProviders>
        {ui}
        <LocationDisplay />
      </AppProviders>
    </MemoryRouter>,
  );
}

/** Render the full app (routes + lazy pages) at a URL. */
export const renderApp = (route = '/') => renderWithProviders(<App />, { route });
