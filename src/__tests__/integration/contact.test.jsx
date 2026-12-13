import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../../services/api';
import { registerUser } from '../../services/auth';
import { saveOrder } from '../../services/orders';
import { mockProductsApi, renderApp } from '../../test-utils';

const submit = async (user) => user.click(await screen.findByRole('button', { name: 'Send message' }));

describe('Contact & support', () => {
  beforeEach(() => mockProductsApi());

  test('empty submission shows three errors and creates no ticket', async () => {
    const user = userEvent.setup();
    renderApp('/contact');
    await submit(user);
    expect(await screen.findByText('Please enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Please tell us how we can help.')).toBeInTheDocument();
    expect(window.localStorage.getItem('technest_support_tickets')).toBeNull();
  });

  test('a short message is rejected', async () => {
    const user = userEvent.setup();
    renderApp('/contact');
    await user.type(await screen.findByLabelText('Full name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), 'asha@mail.com');
    await user.type(screen.getByLabelText('Message'), 'help');
    await submit(user);
    expect(screen.getByText('Message must be at least 10 characters.')).toBeInTheDocument();
  });

  test('valid submission shows a ticket, saves it, clears the message', async () => {
    const user = userEvent.setup();
    renderApp('/contact');
    await user.type(await screen.findByLabelText('Full name'), 'Asha Rao');
    await user.type(screen.getByLabelText('Email'), 'asha@mail.com');
    await user.selectOptions(screen.getByLabelText(/What's this about/), 'Returns & warranty');
    await user.type(screen.getByLabelText('Message'), 'My earbuds stopped charging.');
    await submit(user);
    expect(await screen.findByText(/Thank you, Asha Rao!/)).toBeInTheDocument();
    expect(document.querySelector('.form-note')).toHaveTextContent(/Ticket #TN-\d{6}/);
    expect(screen.getByText(/Thank you, Asha Rao!/)).toBeInTheDocument();
    expect(document.querySelector('.form-note em')).toHaveTextContent('Returns & warranty');
    expect(JSON.parse(window.localStorage.getItem('technest_support_tickets'))).toHaveLength(1);
    expect(screen.getByLabelText('Message')).toHaveValue('');
  });

  test('logged-in users get name and email prefilled', async () => {
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    renderApp('/contact');
    expect(await screen.findByLabelText('Full name')).toHaveValue('Asha Rao');
    expect(screen.getByLabelText('Email')).toHaveValue('asha@mail.com');
  });

  test('order number from the URL is prefilled and tracked against the user’s orders', async () => {
    const user = userEvent.setup();
    const { user: u } = registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    saveOrder({ orderId: 'TN-111111', userId: u.id, placedAt: new Date().toISOString(), estimatedDelivery: 'Tue, Dec 15, 2026', total: 100, items: [] });
    renderApp('/contact?order=TN-111111');
    expect(await screen.findByLabelText(/Order number/)).toHaveValue('TN-111111');
    await user.type(screen.getByLabelText('Message'), 'Where is my parcel please?');
    await submit(user);
    expect(await screen.findByText(/Order TN-111111:/)).toBeInTheDocument();
    expect(document.querySelector('.form-note')).toHaveTextContent('Estimated delivery');
  });

  test('an unknown order number is reported without exposing other users’ orders', async () => {
    const user = userEvent.setup();
    saveOrder({ orderId: 'TN-999999', userId: 'someone-else', placedAt: new Date().toISOString(), total: 1, items: [] });
    renderApp('/contact?order=TN-999999');
    await user.type(await screen.findByLabelText('Full name'), 'Guest');
    await user.type(screen.getByLabelText('Email'), 'guest@mail.com');
    await user.type(screen.getByLabelText('Message'), 'Where is my parcel please?');
    await submit(user);
    expect(await screen.findByText(/couldn’t find order/)).toHaveTextContent('please log in to track it');
  });

  test('if the helpdesk endpoint fails the ticket is still saved locally and the user is told', async () => {
    const user = userEvent.setup();
    jest.spyOn(api, 'postContactMessage').mockRejectedValue(new api.ApiError('Could not send message (503)', 503));
    renderApp('/contact');
    await user.type(await screen.findByLabelText('Full name'), 'Asha Rao');
    await user.type(screen.getByLabelText('Email'), 'asha@mail.com');
    await user.type(screen.getByLabelText('Message'), 'Please call me back soon.');
    await submit(user);
    expect(await screen.findByText(/reach our helpdesk/)).toHaveTextContent('503');
    expect(JSON.parse(window.localStorage.getItem('technest_support_tickets'))).toHaveLength(1);
  });

  test('FAQ accordion opens one answer at a time', async () => {
    const user = userEvent.setup();
    renderApp('/contact');
    const q1 = await screen.findByRole('button', { name: /How long does shipping take/ });
    const q2 = screen.getByRole('button', { name: /What does the 2-year warranty/ });
    expect(q1).toHaveAttribute('aria-expanded', 'true');
    await user.click(q2);
    expect(q2).toHaveAttribute('aria-expanded', 'true');
    expect(q1).toHaveAttribute('aria-expanded', 'false');
    await user.click(q2);
    expect(q2).toHaveAttribute('aria-expanded', 'false');
    expect(within(document.querySelector('.faq-item')).getByRole('region')).toBeInTheDocument();
  });
});
