import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockDeferredProductsApi, mockProductsApi, renderApp } from '../../test-utils';
import { registerUser } from '../../services/auth';
import { getAllOrders } from '../../services/orders';

const seedCart = (lines = [{ id: 'phone-b', qty: 1 }]) => window.localStorage.setItem('technest_cart', JSON.stringify(lines));
const loggedIn = () => registerUser('Asha Rao', 'asha@mail.com', 'hunter22');

async function fillAddress(user, over = {}) {
  const v = { phone: '9876543210', street: 'Flat 4, Nest Orchid', pin: '560102', city: 'Bengaluru', state: 'Karnataka', ...over };
  await user.type(screen.getByLabelText(/Mobile Number/), v.phone);
  await user.type(screen.getByLabelText(/Flat, House No/), v.street);
  await user.type(screen.getByLabelText(/PIN Code/), v.pin);
  await user.type(screen.getByLabelText(/City \/ Town/), v.city);
  await user.selectOptions(screen.getByLabelText(/^State/), v.state);
}

const toPayment = async (user) => {
  await user.click(await screen.findByRole('button', { name: /Proceed to Address/ }));
  await fillAddress(user);
  await user.click(screen.getByRole('button', { name: /Continue to Payment/ }));
  await screen.findByRole('radiogroup', { name: 'Payment method' });
};

describe('Cart & checkout', () => {
  beforeEach(() => mockProductsApi());

  test('empty cart shows a friendly empty state', async () => {
    renderApp('/cart');
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse the shop' })).toHaveAttribute('href', '/shop');
  });

  test('shows a loader while the catalogue loads, then the lines', async () => {
    const api = mockDeferredProductsApi();
    seedCart();
    renderApp('/cart');
    expect(await screen.findByText('Loading your cart…')).toBeInTheDocument();
    await act(async () => { api.release(); });
    expect(await screen.findByText('Beta Phone')).toBeInTheDocument();
  });

  test('changing quantity recalculates totals; removing the last line empties the cart', async () => {
    const user = userEvent.setup();
    seedCart([{ id: 'wear-a', qty: 1 }]); // ₹4,000 → below free-shipping threshold
    renderApp('/cart');
    await screen.findByText('Zeta Watch');
    expect(screen.getByTestId('grand-total')).toHaveTextContent('₹4,199'); // 4000 + 199 shipping
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Zeta Watch' }));
    expect(screen.getByTestId('grand-total')).toHaveTextContent('₹8,000'); // free shipping kicks in
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
    await user.click(screen.getByRole('button', { name: 'Remove Zeta Watch' }));
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  test('promo codes: valid code discounts the total, invalid one is rejected', async () => {
    const user = userEvent.setup();
    seedCart();
    renderApp('/cart');
    await screen.findByText('Beta Phone');
    await user.type(screen.getByLabelText('Promo code'), 'bogus');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(document.querySelector('.toast')).toHaveTextContent(/isn’t valid/);
    expect(screen.getByTestId('grand-total')).toHaveTextContent('₹30,000');

    await user.clear(screen.getByLabelText('Promo code'));
    await user.type(screen.getByLabelText('Promo code'), 'nest10');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByTestId('grand-total')).toHaveTextContent('₹27,000');
    expect(screen.getByText('−₹3,000')).toBeInTheDocument();
  });

  test('logged-out users are sent to log in, then come straight back to the cart', async () => {
    const user = userEvent.setup();
    seedCart();
    renderApp('/cart');
    await user.click(await screen.findByRole('button', { name: /Log in to Checkout/ }));
    expect(await screen.findByRole('tab', { name: 'Sign up' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Continue with Google Demo/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument();
    expect(screen.getByText('Beta Phone')).toBeInTheDocument(); // cart survived the detour
  });

  test('address step validates before letting you continue', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart();
    renderApp('/cart');
    await user.click(await screen.findByRole('button', { name: /Proceed to Address/ }));
    expect(screen.getByLabelText(/Full Name/)).toHaveValue('Asha Rao'); // prefilled from the account
    await user.click(screen.getByRole('button', { name: /Continue to Payment/ }));
    expect(screen.getByText('Enter a valid 10-digit mobile number.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid 6-digit PIN code.')).toBeInTheDocument();
    expect(screen.getByText('Please select a state.')).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup', { name: 'Payment method' })).not.toBeInTheDocument();
    // errors clear as the user fixes each field
    await user.type(screen.getByLabelText(/Mobile Number/), '9876543210');
    expect(screen.queryByText('Enter a valid 10-digit mobile number.')).not.toBeInTheDocument();
  });

  test('phone and PIN inputs only accept digits', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart();
    renderApp('/cart');
    await user.click(await screen.findByRole('button', { name: /Proceed to Address/ }));
    await user.type(screen.getByLabelText(/Mobile Number/), '98ab76');
    expect(screen.getByLabelText(/Mobile Number/)).toHaveValue('9876');
  });

  test('FULL FLOW: bag → address → UPI payment → confirmation, order saved, cart cleared', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart([{ id: 'phone-b', qty: 1 }, { id: 'audio-b', qty: 2 }]); // 30,000 + 16,000
    renderApp('/cart');
    await toPayment(user);
    expect(screen.getByText(/Asha Rao, Bengaluru \(560102\)/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Place Order & Pay/ }));
    expect(await screen.findByText('Order Successfully Placed!', {}, { timeout: 4000 })).toBeInTheDocument();

    const orders = getAllOrders();
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ total: 46000, subtotal: 46000, shipping: 0, userEmail: 'asha@mail.com' });
    expect(orders[0].items).toHaveLength(2);
    expect(orders[0].payment.method).toMatch(/UPI/);
    expect(screen.getByTestId('order-id')).toHaveTextContent(orders[0].orderId);
    expect(JSON.parse(window.localStorage.getItem('technest_cart'))).toEqual([]);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    expect(JSON.parse(window.localStorage.getItem(`technest_saved_address_${orders[0].userId}`)).city).toBe('Bengaluru');

    // the order is visible in the profile afterwards
    await user.click(screen.getByRole('link', { name: /Account: Asha Rao/ }));
    expect(await screen.findByTestId('order-count')).toHaveTextContent('1');
    expect(screen.getByText(orders[0].orderId)).toBeInTheDocument();
  });

  test('card payment: validates number (Luhn), expiry and CVV, then succeeds with a valid card', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart();
    renderApp('/cart');
    await toPayment(user);
    await user.click(screen.getByText('Credit or Debit Card'));
    await user.click(screen.getByRole('button', { name: /Place Order & Pay/ }));
    expect(screen.getByText('Enter a valid card number.')).toBeInTheDocument();
    expect(screen.getByText('Use MM/YY format.')).toBeInTheDocument();
    expect(screen.getByText('Enter a 3 or 4 digit CVV.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Card Number'), '4111111111111112');
    expect(screen.getByLabelText('Card Number')).toHaveValue('4111 1111 1111 1112'); // auto-formatted
    await user.type(screen.getByLabelText('Name on Card'), 'Asha Rao');
    await user.type(screen.getByLabelText(/Valid Thru/), '0120');
    await user.type(screen.getByLabelText(/CVV/), '123');
    await user.click(screen.getByRole('button', { name: /Place Order & Pay/ }));
    expect(screen.getByText('That card number looks incorrect.')).toBeInTheDocument();
    expect(screen.getByText('This card has expired.')).toBeInTheDocument();
    expect(getAllOrders()).toHaveLength(0);

    await user.clear(screen.getByLabelText('Card Number'));
    await user.type(screen.getByLabelText('Card Number'), '4111111111111111');
    await user.clear(screen.getByLabelText(/Valid Thru/));
    await user.type(screen.getByLabelText(/Valid Thru/), '1230');
    await user.click(screen.getByRole('button', { name: /Place Order & Pay/ }));
    expect(await screen.findByText('Order Successfully Placed!', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(getAllOrders()[0].payment.method).toMatch(/ending in 1111/);
  });

  test('cash on delivery requires the verification code and is marked pending', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart();
    renderApp('/cart');
    await toPayment(user);
    await user.click(screen.getByText('Cash on Delivery (COD)'));
    await user.type(screen.getByLabelText(/Enter code/), '0000');
    jest.spyOn(Math, 'random'); // keep randomness real; just read the displayed code
    const code = screen.getByLabelText('Verification code').textContent;
    const wrong = code === '0000' ? '1111' : '0000';
    await user.clear(screen.getByLabelText(/Enter code/));
    await user.type(screen.getByLabelText(/Enter code/), wrong);
    await user.click(screen.getByRole('button', { name: /Place Order & Pay/ }));
    expect(screen.getByText(/code doesn’t match/)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Enter code/));
    await user.type(screen.getByLabelText(/Enter code/), code);
    await user.click(screen.getByRole('button', { name: /Place Order & Pay/ }));
    expect(await screen.findByText('Order Successfully Placed!', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(getAllOrders()[0].payment.status).toMatch(/Pending/);
  });

  test('back buttons move between steps without losing entered data', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart();
    renderApp('/cart');
    await toPayment(user);
    await user.click(screen.getByRole('button', { name: /Change Address/ }));
    expect(screen.getByLabelText(/PIN Code/)).toHaveValue('560102');
    await user.click(screen.getByRole('button', { name: /Back to Bag/ }));
    expect(screen.getByText('Beta Phone')).toBeInTheDocument();
  });

  test('the stepper marks progress for assistive tech', async () => {
    const user = userEvent.setup();
    loggedIn();
    seedCart();
    renderApp('/cart');
    const stepper = await screen.findByRole('list', { name: 'Checkout progress' });
    expect(stepper.querySelector('[aria-current="step"]')).toHaveTextContent('Bag');
    await user.click(screen.getByRole('button', { name: /Proceed to Address/ }));
    await waitFor(() => expect(stepper.querySelector('[aria-current="step"]')).toHaveTextContent('Delivery Address'));
    expect(within(stepper).getAllByText(/./).length).toBeGreaterThan(0);
  });

  test('catalogue failure on the cart page offers a retry', async () => {
    mockProductsApi([], { fail: true });
    seedCart();
    renderApp('/cart');
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/i);
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
