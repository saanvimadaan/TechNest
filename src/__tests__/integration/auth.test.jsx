import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockProductsApi, renderApp } from '../../test-utils';
import { registerUser } from '../../services/auth';
import { clearSession } from '../../services/auth';

const fillSignup = async (user, { name = 'Asha Rao', email = 'asha@mail.com', password = 'hunter22' } = {}) => {
  await user.click(screen.getByRole('tab', { name: 'Sign up' }));
  await user.type(screen.getByLabelText('Full name'), name);
  await user.type(screen.getByLabelText('Email address'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
};

describe('Login / sign-up', () => {
  beforeEach(() => mockProductsApi());

  test('empty login shows field-level errors and does not authenticate', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(await screen.findByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true');
  });

  test('signup validates every field', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(await screen.findByRole('tab', { name: 'Sign up' }));
    await user.click(screen.getByLabelText(/I agree/)); // un-tick the (pre-ticked) terms box
    await user.type(screen.getByLabelText('Email address'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), '123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 6 characters.')).toBeInTheDocument();
    expect(screen.getByText(/must accept the Terms/)).toBeInTheDocument();
  });

  test('creating an account logs you in and shows your profile + header avatar', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await screen.findByRole('tab', { name: 'Sign up' });
    await fillSignup(user);
    expect(await screen.findByRole('heading', { name: 'Asha Rao' })).toBeInTheDocument();
    expect(screen.getByText('asha@mail.com')).toBeInTheDocument();
    expect(screen.getByTestId('order-count')).toHaveTextContent('0');
    expect(screen.getByRole('link', { name: 'Account: Asha Rao' })).toHaveTextContent('A');
  });

  test('duplicate email is rejected with a visible alert', async () => {
    const user = userEvent.setup();
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    clearSession();
    renderApp('/login');
    await screen.findByRole('tab', { name: 'Sign up' });
    await fillSignup(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(/already exists/i);
  });

  test('wrong password shows a generic error; correct password logs in', async () => {
    const user = userEvent.setup();
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    clearSession();
    renderApp('/login');
    await user.type(await screen.findByLabelText('Email address'), 'asha@mail.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');

    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'hunter22');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('heading', { name: 'Asha Rao' })).toBeInTheDocument();
  });

  test('social demo login works and Sign Out returns to the login form', async () => {
    const user = userEvent.setup();
    renderApp('/login');
    await user.click(await screen.findByRole('button', { name: /Continue with Google Demo/ }));
    expect(await screen.findByRole('heading', { name: 'Google User' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign Out' }));
    expect(await screen.findByRole('tab', { name: 'Log in' })).toBeInTheDocument();
    expect(window.localStorage.getItem('technest_auth_user')).toBeNull();
  });

  test('being sent here from the cart shows a hint and returns you to /cart after login', async () => {
    const user = userEvent.setup();
    renderApp({ pathname: '/login', state: { from: '/cart' } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/log in or create an account to continue/i);
    await fillSignup(user);
    expect(await screen.findByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/cart');
  });

  test('a signed-in user who visits /login sees their profile instead of the form', async () => {
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    renderApp('/login');
    const card = (await screen.findByRole('heading', { name: 'Asha Rao' })).closest('.auth-card');
    expect(within(card).queryByRole('tab', { name: 'Log in' })).not.toBeInTheDocument();
  });
});
