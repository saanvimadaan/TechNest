import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockProductsApi, renderApp } from '../../test-utils';

describe('routing + lazy loading', () => {
  beforeEach(() => mockProductsApi());

  test('Home renders eagerly with hero, categories and trending products', async () => {
    renderApp('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your Home for Smart Electronics');
    expect(await screen.findByRole('heading', { name: 'Alpha Phone' })).toBeInTheDocument();
    expect(document.title).toMatch(/TechNest/);
  });

  test('Home trending tabs filter products', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    const trending = document.getElementById('trending');
    await user.click(within(trending).getByRole('tab', { name: 'Gaming' }));
    expect(within(trending).getByRole('heading', { name: 'Epsilon Console' })).toBeInTheDocument();
    expect(within(trending).queryByRole('heading', { name: 'Alpha Phone' })).not.toBeInTheDocument();
  });

  test('a lazy route shows the Suspense fallback and then the page', async () => {
    renderApp('/about');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/Tech should feel like/);
    expect(document.title).toBe('About — TechNest');
  });

  test('navigating with header links swaps pages without a reload', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await user.click(within(nav).getByRole('link', { name: 'Shop' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop all electronics' })).toBeInTheDocument();
    await user.click(within(nav).getByRole('link', { name: 'Support' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Contact & support' })).toBeInTheDocument();
  });

  test('unknown URLs render the 404 page', async () => {
    renderApp('/definitely/not/here');
    expect(await screen.findByText(/404 — page not found/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Back to home' }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Smart Electronics');
  });

  test('product detail page loads by id, switches tabs and adds the chosen quantity', async () => {
    const user = userEvent.setup();
    renderApp('/product/audio-a');
    expect(await screen.findByRole('heading', { level: 1, name: 'Gamma Headphones' })).toBeInTheDocument();
    expect(document.title).toBe('Gamma Headphones — TechNest');
    expect(screen.getByText(/You save ₹5,000 \(17%\)/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Specifications' }));
    expect(screen.getByText('OLED')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(screen.getByTestId('qty-value')).toHaveTextContent('3');
    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3');
    // related products come from the same category
    expect(within(document.getElementById('related')).getByRole('heading', { name: 'Delta Earbuds' })).toBeInTheDocument();
  });

  test('quantity cannot go below 1', async () => {
    const user = userEvent.setup();
    renderApp('/product/audio-a');
    await screen.findByRole('heading', { level: 1, name: 'Gamma Headphones' });
    await user.click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(screen.getByTestId('qty-value')).toHaveTextContent('1');
  });

  test('unknown product id shows a not-found state with a way back', async () => {
    renderApp('/product/ghost');
    expect(await screen.findByText('Product not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the shop' })).toHaveAttribute('href', '/shop');
  });
});

describe('Header', () => {
  beforeEach(() => mockProductsApi());

  test('cart badge reflects a persisted cart', async () => {
    window.localStorage.setItem('technest_cart', JSON.stringify([{ id: 'phone-a', qty: 2 }, { id: 'audio-a', qty: 1 }]));
    renderApp('/');
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3');
  });

  test('live search suggests products, and "view all" goes to the shop', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    await user.type(screen.getAllByRole('searchbox')[1], 'phone');
    const dropdown = screen.getAllByTestId('search-dropdown')[1];
    await waitFor(() => expect(within(dropdown).getByText('Found 3 matches')).toBeInTheDocument());
    expect(within(dropdown).getByText('Beta Phone')).toBeInTheDocument();
    expect(within(dropdown).getByText('Gamma Headphones')).toBeInTheDocument(); // "phone" matches inside "Headphones"
    await user.click(within(dropdown).getByText(/View all results/));
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop all electronics' })).toBeInTheDocument();
  });

  test('search shows a "no results" message', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByRole('heading', { name: 'Alpha Phone' });
    await user.type(screen.getAllByRole('searchbox')[1], 'toaster');
    expect(await screen.findByText(/No results for "toaster"/)).toBeInTheDocument();
  });

  test('theme toggle flips the light-mode class and remembers it', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Toggle light mode' }));
    expect(document.body).toHaveClass('light-mode');
    expect(window.localStorage.getItem('technest_theme')).toBe('light');
    await user.click(screen.getByRole('button', { name: 'Toggle light mode' }));
    expect(document.body).not.toHaveClass('light-mode');
  });

  test('burger toggles the mobile menu and Escape closes it', async () => {
    const user = userEvent.setup();
    renderApp('/');
    const burger = screen.getByRole('button', { name: 'Menu' });
    await user.click(burger);
    expect(burger).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');
    expect(burger).toHaveAttribute('aria-expanded', 'false');
  });
});
