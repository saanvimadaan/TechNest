import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { filterProducts } from '../../pages/Shop';
import { mockDeferredProductsApi, mockProductsApi, PRODUCTS, renderApp } from '../../test-utils';

describe('filterProducts (pure)', () => {
  test('filters by category, search and sorts', () => {
    expect(filterProducts(PRODUCTS, { cat: 'audio' }).map((p) => p.id)).toEqual(['audio-a', 'audio-b']);
    expect(filterProducts(PRODUCTS, { search: 'ZETA' }).map((p) => p.id)).toEqual(['wear-a']);
    expect(filterProducts(PRODUCTS, { sort: 'price-low' })[0].id).toBe('wear-a');
    expect(filterProducts(PRODUCTS, { sort: 'price-high' })[0].id).toBe('phone-a');
    expect(filterProducts(PRODUCTS, { sort: 'rating' })[0].id).toBe('phone-a');
    expect(filterProducts(PRODUCTS, { search: 'nothing-matches' })).toEqual([]);
  });
});

describe('Shop page (REST data + filters)', () => {
  test('shows loading skeletons, then the products fetched from the API', async () => {
    const api = mockDeferredProductsApi();
    renderApp('/shop');
    expect(await screen.findAllByTestId('product-skeleton')).toHaveLength(12);
    expect(screen.queryByRole('heading', { name: 'Alpha Phone' })).not.toBeInTheDocument();
    await act(async () => { api.release(); });
    expect(await screen.findByRole('heading', { name: 'Alpha Phone' })).toBeInTheDocument();
    expect(screen.queryByTestId('product-skeleton')).not.toBeInTheDocument();
    expect(screen.getByText('6 products')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1); // one request shared via context, not one per component
  });

  test('shows an error state and recovers with "Try again"', async () => {
    const user = userEvent.setup();
    mockProductsApi(PRODUCTS, { fail: true });
    renderApp('/shop');
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/i);
    mockProductsApi(); // the network comes back
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('heading', { name: 'Alpha Phone' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('server errors (500) are reported too', async () => {
    mockProductsApi(PRODUCTS, { status: 500 });
    renderApp('/shop');
    expect(await screen.findByRole('alert')).toHaveTextContent(/request failed \(500\)/i);
  });

  test('category tabs filter the grid and update the URL', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/shop');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    await user.click(screen.getByRole('tab', { name: 'Audio' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/shop?cat=audio');
    expect(screen.getByText('2 products')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Alpha Phone' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gamma Headphones' })).toBeInTheDocument();
  });

  test('deep links (?cat & ?sort) are honoured on first render', async () => {
    mockProductsApi();
    renderApp('/shop?cat=phones&sort=price-low');
    const grid = (await screen.findByRole('heading', { name: 'Beta Phone' })).closest('.prod-grid');
    const names = within(grid).getAllByRole('heading', { level: 4 }).map((h) => h.textContent);
    expect(names).toEqual(['Beta Phone', 'Alpha Phone']);
    expect(screen.getByRole('tab', { name: 'Phones' })).toHaveAttribute('aria-selected', 'true');
  });

  test('typing in the search box is debounced into the URL and filters results', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/shop');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    await user.type(screen.getByLabelText('Search the shop'), 'earbuds');
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/shop?search=earbuds'));
    expect(screen.getByText('1 product')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Delta Earbuds' })).toBeInTheDocument();
  });

  test('no matches → empty state; "Clear filters" restores everything', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/shop?search=zzzz');
    expect(await screen.findByText('No products match that')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByRole('heading', { name: 'Alpha Phone' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/shop$/);
  });

  test('sort dropdown reorders products', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/shop');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    await user.selectOptions(screen.getByLabelText('Sort products'), 'price-high');
    expect(screen.getByTestId('location')).toHaveTextContent('sort=price-high');
    const first = screen.getAllByRole('heading', { level: 4 })[0];
    expect(first).toHaveTextContent('Alpha Phone');
  });

  test('add to cart updates the header badge and persists to localStorage; wishlist works too', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/shop');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');

    await user.click(screen.getByRole('button', { name: 'Add Alpha Phone to cart' }));
    await waitFor(() => expect(screen.getByTestId('cart-count')).toHaveTextContent('1'));
    expect(JSON.parse(window.localStorage.getItem('technest_cart'))).toEqual([{ id: 'phone-a', qty: 1 }]);
    expect(document.querySelector('.toast')).toHaveTextContent('Alpha Phone added to cart');

    await user.click(screen.getByRole('button', { name: 'Save Beta Phone to wishlist' }));
    expect(screen.getByTestId('wish-count')).toHaveTextContent('1');
    // wishlist section now lists it
    const wishSection = document.getElementById('wishlist');
    expect(within(wishSection).getByRole('heading', { name: 'Beta Phone' })).toBeInTheDocument();
  });
});
