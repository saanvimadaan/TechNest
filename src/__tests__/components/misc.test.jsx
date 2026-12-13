import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorBoundary from '../../components/ErrorBoundary';
import { ErrorState, EmptyState, ProductSkeletons } from '../../components/AsyncStates';
import NewsletterForm from '../../components/NewsletterForm';
import DealCountdown from '../../components/DealCountdown';
import { cartReducer } from '../../context/CartContext';
import { splitDuration } from '../../hooks/useCountdown';
import useDebounce from '../../hooks/useDebounce';
import { renderHook } from '@testing-library/react';

describe('<ErrorBoundary />', () => {
  const Boom = () => { throw new Error('kaboom'); };
  test('catches a render error, shows a fallback, and logs it', () => {
    const onError = jest.fn();
    render(<ErrorBoundary onError={onError}><Boom /></ErrorBoundary>);
    expect(screen.getByRole('alert')).toHaveTextContent('kaboom');
    expect(onError).toHaveBeenCalledTimes(1);
  });
  test('"Try again" re-renders the children', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;
    const Maybe = () => (shouldThrow ? <Boom /> : <p>recovered</p>);
    render(<ErrorBoundary onError={() => {}}><Maybe /></ErrorBoundary>);
    shouldThrow = false;
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(screen.getByText('recovered')).toBeInTheDocument();
  });
  test('renders children untouched when nothing fails', () => {
    render(<ErrorBoundary><p>fine</p></ErrorBoundary>);
    expect(screen.getByText('fine')).toBeInTheDocument();
  });
});

describe('async state components', () => {
  test('ErrorState shows the message and fires retry', async () => {
    const onRetry = jest.fn();
    render(<ErrorState message="Network error" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Network error');
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalled();
  });
  test('ProductSkeletons renders the requested number of placeholders', () => {
    render(<ProductSkeletons count={5} />);
    expect(screen.getAllByTestId('product-skeleton')).toHaveLength(5);
  });
  test('EmptyState action button', async () => {
    const onAction = jest.fn();
    render(<EmptyState title="Nothing" message="m" actionLabel="Reset" onAction={onAction} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onAction).toHaveBeenCalled();
  });
});

describe('<NewsletterForm />', () => {
  test('rejects an invalid email, then confirms a valid one and clears the field', async () => {
    const user = userEvent.setup();
    render(<NewsletterForm />);
    const input = screen.getByLabelText('Email address');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('status')).toHaveTextContent(/enter your email/i);
    await user.type(input, 'bad');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await user.clear(input);
    await user.type(input, 'me@mail.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('status')).toHaveTextContent("You're in! Confirmation sent to me@mail.com");
    expect(input).toHaveValue('');
  });
});

describe('cartReducer', () => {
  test('add creates a line, then increments it', () => {
    let s = cartReducer([], { type: 'add', id: 'a' });
    expect(s).toEqual([{ id: 'a', qty: 1 }]);
    s = cartReducer(s, { type: 'add', id: 'a', qty: 2 });
    expect(s).toEqual([{ id: 'a', qty: 3 }]);
  });
  test('setQty updates, and 0 removes the line', () => {
    const s = [{ id: 'a', qty: 1 }, { id: 'b', qty: 2 }];
    expect(cartReducer(s, { type: 'setQty', id: 'b', qty: 5 })[1].qty).toBe(5);
    expect(cartReducer(s, { type: 'setQty', id: 'a', qty: 0 })).toEqual([{ id: 'b', qty: 2 }]);
  });
  test('remove / clear / replace / unknown action', () => {
    const s = [{ id: 'a', qty: 1 }];
    expect(cartReducer(s, { type: 'remove', id: 'a' })).toEqual([]);
    expect(cartReducer(s, { type: 'clear' })).toEqual([]);
    expect(cartReducer(s, { type: 'replace', lines: [{ id: 'z', qty: 9 }] })).toEqual([{ id: 'z', qty: 9 }]);
    expect(cartReducer(s, { type: 'nope' })).toBe(s);
  });
  test('never mutates the previous state', () => {
    const s = Object.freeze([Object.freeze({ id: 'a', qty: 1 })]);
    expect(() => cartReducer(s, { type: 'add', id: 'a' })).not.toThrow();
  });
});

describe('hooks', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('useDebounce only updates after the delay', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 200), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    expect(result.current).toBe('a');
    act(() => { jest.advanceTimersByTime(199); });
    expect(result.current).toBe('a');
    act(() => { jest.advanceTimersByTime(2); });
    expect(result.current).toBe('ab');
  });
  test('useDebounce restarts the timer on every change', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 200), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    act(() => { jest.advanceTimersByTime(150); });
    rerender({ v: 'abc' });
    act(() => { jest.advanceTimersByTime(150); });
    expect(result.current).toBe('a');
    act(() => { jest.advanceTimersByTime(60); });
    expect(result.current).toBe('abc');
  });
  test('splitDuration breaks milliseconds into d/h/m/s', () => {
    expect(splitDuration(2 * 86400000 + 14 * 3600000 + 36 * 60000 + 9000)).toEqual({ days: 2, hours: 14, mins: 36, secs: 9 });
  });
  test('<DealCountdown /> ticks down once per second', () => {
    render(<DealCountdown />);
    expect(screen.getByRole('timer')).toHaveTextContent('02');
    act(() => { jest.advanceTimersByTime(10000); });
    expect(screen.getByText('59')).toBeInTheDocument(); // 36:09 → 35:59
  });
});
