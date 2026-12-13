import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCard from '../../components/ProductCard';
import { stars } from '../../utils/format';
import { PRODUCTS } from '../../test-utils';

// Spy on a helper ProductCard calls on every render — lets us COUNT renders (memoization proof).
jest.mock('../../utils/format', () => {
  const actual = jest.requireActual('../../utils/format');
  return { ...actual, stars: jest.fn(actual.stars) };
});

const product = PRODUCTS[0];
const setup = (props = {}) => {
  const onAdd = jest.fn(() => Promise.resolve());
  const onToggleWish = jest.fn();
  render(<MemoryRouter><ProductCard product={product} wished={false} onAdd={onAdd} onToggleWish={onToggleWish} {...props} /></MemoryRouter>);
  return { onAdd, onToggleWish };
};

describe('<ProductCard />', () => {
  test('shows name, category, formatted prices, badge and a lazy-loaded image', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Alpha Phone' })).toBeInTheDocument();
    expect(screen.getByText('₹1,00,000')).toBeInTheDocument();
    expect(screen.getByText('₹1,20,000')).toBeInTheDocument();
    expect(screen.getByText('Trending')).toBeInTheDocument();
    expect(screen.getByAltText('Alpha Phone')).toHaveAttribute('loading', 'lazy');
  });

  test('links to the product page', () => {
    setup();
    expect(screen.getByRole('link', { name: /view alpha phone/i })).toHaveAttribute('href', '/product/phone-a');
  });

  test('add button goes idle → adding → added → idle and calls onAdd with the product', async () => {
    const user = userEvent.setup();
    let resolveAdd;
    const onAdd = jest.fn(() => new Promise((r) => { resolveAdd = r; }));
    setup({ onAdd });
    await user.click(screen.getByRole('button', { name: /add alpha phone to cart/i }));
    expect(onAdd).toHaveBeenCalledWith(product);
    expect(screen.getByRole('button', { name: /add alpha phone to cart/i })).toBeDisabled();
    expect(screen.getByText('Wait…')).toBeInTheDocument();
    await act(async () => { resolveAdd(); });
    expect(await screen.findByText('Added!')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /add alpha phone to cart/i }, { timeout: 2000 })).toBeEnabled();
  });

  test('wishlist button reports the product and reflects the pressed state', async () => {
    const user = userEvent.setup();
    const { onToggleWish } = setup({ wished: true });
    const btn = screen.getByRole('button', { name: /remove alpha phone from wishlist/i });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    await user.click(btn);
    expect(onToggleWish).toHaveBeenCalledWith(product);
  });

  test('a failing add returns the button to idle instead of crashing', async () => {
    const user = userEvent.setup();
    setup({ onAdd: jest.fn(() => Promise.reject(new Error('boom'))) });
    await user.click(screen.getByRole('button', { name: /add alpha phone to cart/i }));
    expect(await screen.findByRole('button', { name: /add alpha phone to cart/i })).toBeEnabled();
  });
});

describe('React.memo behaviour (performance)', () => {
  const stable = { onAdd: () => Promise.resolve(), onToggleWish: () => {} };
  function Parent() {
    const [n, setN] = useState(0);
    const [wished, setWished] = useState(false);
    return (
      <MemoryRouter>
        <button onClick={() => setN(n + 1)}>unrelated update {n}</button>
        <button onClick={() => setWished(true)}>wish it</button>
        <ProductCard product={product} wished={wished} {...stable} />
      </MemoryRouter>
    );
  }

  test('does NOT re-render when the parent re-renders with identical props', async () => {
    const user = userEvent.setup();
    render(<Parent />);
    const rendersAfterMount = stars.mock.calls.length;
    expect(rendersAfterMount).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /unrelated update/ }));
    await user.click(screen.getByRole('button', { name: /unrelated update/ }));
    expect(screen.getByRole('button', { name: /unrelated update 2/ })).toBeInTheDocument(); // parent DID re-render…
    expect(stars.mock.calls.length).toBe(rendersAfterMount); // …the memoised card did not.
  });

  test('DOES re-render when a prop it uses changes', async () => {
    const user = userEvent.setup();
    render(<Parent />);
    const before = stars.mock.calls.length;
    await user.click(screen.getByRole('button', { name: 'wish it' }));
    expect(stars.mock.calls.length).toBeGreaterThan(before);
    expect(screen.getByRole('button', { name: /remove alpha phone from wishlist/i })).toBeInTheDocument();
  });
});
