import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { registerUser } from '../../services/auth';
import { saveOrder } from '../../services/orders';
import { mockDeferredProductsApi, mockProductsApi, renderApp } from '../../test-utils';

const tile = (name) => screen.getByRole('group', { name });
const bodyRows = () => screen.getAllByRole('row').slice(1);

describe('Dashboard (mini project)', () => {
  test('shows KPIs, charts and a table computed from the API data', async () => {
    mockProductsApi();
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { level: 1, name: 'Catalogue dashboard' })).toBeInTheDocument();
    await within(await screen.findByRole('group', { name: 'Products' })).findByText('6');
    expect(within(tile('Average rating')).getByText(/4\.62/)).toBeInTheDocument();
    expect(within(tile('On sale')).getByText('4')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Reviews by category' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: 'Gaming: 1,200' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Product performance' })).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(6);
  });

  test('KPI tiles show a placeholder while loading', async () => {
    const api = mockDeferredProductsApi();
    renderApp('/dashboard');
    expect(await within(await screen.findByRole('group', { name: 'Products' })).findByText('…')).toBeInTheDocument();
    await act(async () => { api.release(); });
    expect(await within(tile('Products')).findByText('6')).toBeInTheDocument();
  });

  test('table defaults to most-reviewed first and re-sorts on header click', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/dashboard');
    await screen.findByText('Epsilon Console');
    expect(within(bodyRows()[0]).getByText('Epsilon Console')).toBeInTheDocument(); // 1,200 reviews
    await user.click(within(screen.getByRole('columnheader', { name: /^Price/ })).getByRole('button'));
    expect(within(bodyRows()[0]).getByText('Zeta Watch')).toBeInTheDocument(); // cheapest
    await user.click(within(screen.getByRole('columnheader', { name: /^Price/ })).getByRole('button'));
    expect(within(bodyRows()[0]).getByText('Alpha Phone')).toBeInTheDocument(); // most expensive
  });

  test('the category filter updates KPIs, price chart and table together', async () => {
    const user = userEvent.setup();
    mockProductsApi();
    renderApp('/dashboard');
    await screen.findByText('Epsilon Console');
    await user.click(screen.getByRole('button', { name: 'Audio' }));
    expect(within(tile('Products')).getByText('2')).toBeInTheDocument();
    expect(within(tile('On sale')).getByText('2')).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(2);
    expect(screen.getByText(/Page 1 of 1 · 2 rows/)).toBeInTheDocument();
    expect(screen.queryByText('Epsilon Console')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'All categories' }));
    expect(bodyRows()).toHaveLength(6);
  });

  test('"Your spend" chart and order KPI use the signed-in user’s orders only', async () => {
    mockProductsApi();
    const { user } = registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    const now = new Date().toISOString();
    saveOrder({ orderId: 'TN-100001', userId: user.id, placedAt: now, total: 5000, items: [{ qty: 2 }] });
    saveOrder({ orderId: 'TN-100002', userId: 'someone-else', placedAt: now, total: 99999, items: [{ qty: 1 }] });
    renderApp('/dashboard');
    await screen.findByText('Epsilon Console');
    expect(within(tile('Your orders')).getByText('1')).toBeInTheDocument();
    expect(within(tile('Your orders')).getByText('₹5,000 spent')).toBeInTheDocument();
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'short' });
    expect(screen.getByRole('listitem', { name: `${today}: ₹5,000` })).toBeInTheDocument();
  });

  test('without orders the spend chart explains itself', async () => {
    mockProductsApi();
    renderApp('/dashboard');
    expect(await screen.findByText(/No orders in the last 7 days/)).toBeInTheDocument();
    expect(within(tile('Your orders')).getByText('log in to see yours')).toBeInTheDocument();
  });

  test('API failure shows an error with retry, and retry recovers', async () => {
    const user = userEvent.setup();
    mockProductsApi([], { status: 503 });
    renderApp('/dashboard');
    expect(await screen.findByRole('alert')).toHaveTextContent(/503/);
    mockProductsApi();
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Epsilon Console')).toBeInTheDocument();
  });
});
