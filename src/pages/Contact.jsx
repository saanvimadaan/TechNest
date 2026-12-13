import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import Field from '../components/checkout/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { postContactMessage } from '../services/api';
import { findUserOrder, getOrderStatus, saveTicket } from '../services/orders';
import { validateContactForm } from '../utils/validators';

const FAQS = [
  ['How long does shipping take?', 'Most orders ship within 24 hours and arrive in 2–4 business days. Same-day delivery is available in 18 cities at checkout.'],
  ['What does the 2-year warranty actually cover?', 'Manufacturing defects and hardware failure under normal use, full stop. No usage logs to submit, no repair-shop runaround — contact us and we\'ll sort a replacement or repair.'],
  ['Can I return something after opening it?', 'Yes — you have 30 days from delivery, opened or not. We just ask that it\'s in resellable condition with the original accessories.'],
  ['Do you ship outside India?', 'Not yet — we currently ship within India only, but international shipping is on our roadmap for next year.'],
  ['How do I track an existing order?', 'Use the order number from your confirmation email in the contact form above, and we\'ll pull up the latest status for you.'],
];

const INFO = [
  ['Live chat & phone', 'Mon–Sun, 9am–9pm IST · +91 80 4000 1234'],
  ['Email', 'support@technest.example — replies within a day'],
  ['Warehouse & returns', '4th Floor, Nest House, HSR Layout, Bengaluru 560102'],
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ maxWidth: 760 }}>
      {FAQS.map(([q, a], i) => (
        <div className={`faq-item${open === i ? ' open' : ''}`} key={q}>
          <button type="button" className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} style={{ width: '100%', background: 'none', border: 0, color: 'inherit', textAlign: 'left' }}>
            {q}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          </button>
          <div className="faq-a" role="region"><p>{a}</p></div>
        </div>
      ))}
    </div>
  );
}

export default function Contact() {
  useDocumentTitle('Support');
  const { user } = useAuth();
  const { showToast } = useToast();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', topic: 'Order status', order: params.get('order') || '', message: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validateContactForm(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSending(true);
    const ticketId = `TN-${Math.floor(100000 + Math.random() * 900000)}`;
    const ticket = { ticketId, ...form, date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }), status: 'Open' };
    let sendError = '';
    try { await postContactMessage(ticket); } catch (err) { sendError = err.message; }
    saveTicket(ticket);

    let tracking = null;
    if (form.order.trim()) {
      const found = findUserOrder(form.order, user);
      tracking = found
        ? { found: true, id: found.orderId, label: getOrderStatus(found).label, eta: found.estimatedDelivery }
        : { found: false, id: form.order.trim(), loggedIn: Boolean(user) };
    }
    setResult({ ticketId, name: form.name.trim(), email: form.email.trim(), topic: form.topic, tracking, sendError });
    setForm((f) => ({ ...f, order: '', message: '' }));
    setSending(false);
    showToast(`Support Ticket #${ticketId} created!`);
  };

  return (
    <>
      <PageHero trail={[{ label: 'Home', to: '/' }, { label: 'Support' }]} eyebrow="WE ACTUALLY PICK UP" title="Contact & support">
        <p>Order questions, warranty claims, or just deciding between two products — reach us however&apos;s easiest.</p>
      </PageHero>

      <section className="section">
        <div className="wrap">
          <div className="contact-grid">
            <Reveal>
              {INFO.map(([title, text]) => (
                <div className="contact-info-card" key={title}>
                  <div className="feat-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg></div>
                  <div><h4>{title}</h4><p>{text}</p></div>
                </div>
              ))}
              <div className="photo" style={{ borderRadius: 'var(--radius)', aspectRatio: '16/10', marginTop: 24, border: '1px solid var(--border)' }}>
                <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=900&auto=format&fit=crop" alt="Map view of city streets near the TechNest warehouse" loading="lazy" />
              </div>
            </Reveal>

            <Reveal as="form" className="contact-form" onSubmit={onSubmit} noValidate aria-label="Contact form">
              <div className="form-row">
                <Field label="Full name" error={errors.name}>{(p) => <input type="text" placeholder="Your name" {...p} value={form.name} onChange={set('name')} />}</Field>
                <Field label="Email" error={errors.email}>{(p) => <input type="email" placeholder="you@email.com" {...p} value={form.email} onChange={set('email')} />}</Field>
              </div>
              <Field label="What's this about">
                {(p) => (
                  <select {...p} value={form.topic} onChange={set('topic')}>
                    {['Order status', 'Returns & warranty', 'Product question', 'Something else'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                )}
              </Field>
              <Field label="Order number (optional)">{(p) => <input type="text" placeholder="e.g. TN-482913" {...p} value={form.order} onChange={set('order')} />}</Field>
              <Field label="Message" error={errors.message}>{(p) => <textarea placeholder="Tell us what's going on..." {...p} value={form.message} onChange={set('message')} />}</Field>
              <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>

              {result && (
                <div className="form-note show" role="status" style={{ marginTop: 16 }}>
                  <div style={{ padding: 18, background: 'var(--surface-2)', border: '1px solid var(--border-strong)', borderRadius: 12, textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, fontWeight: 700, color: 'var(--cyan)' }}>Ticket #{result.ticketId}</span>
                      <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 999, background: 'var(--good)', color: '#052e16', fontWeight: 700 }}>RECEIVED</span>
                    </div>
                    <p style={{ fontSize: 13.5, color: 'var(--text)', marginBottom: 6 }}><strong>Thank you, {result.name}!</strong> Your inquiry regarding <em>{result.topic}</em> has been assigned to our support team.</p>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>A confirmation was sent to <strong>{result.email}</strong>. Expected response within <strong>2–4 hours</strong>.</p>
                    {result.sendError && <p style={{ fontSize: 12, color: 'var(--coral)', marginTop: 8 }}>Note: we couldn&apos;t reach our helpdesk ({result.sendError}), but your ticket is saved on this device.</p>}
                    {result.tracking && (
                      <div style={{ marginTop: 10, padding: 10, background: 'var(--bg)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                        📦 {result.tracking.found
                          ? <><strong>Order {result.tracking.id}:</strong> {result.tracking.label} · Estimated delivery {result.tracking.eta}</>
                          : <>We couldn’t find order <strong>{result.tracking.id}</strong> on your account{result.tracking.loggedIn ? '' : ' — please log in to track it'}. Our team will check it manually.</>}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">BEFORE YOU WRITE IN</span><h2>Frequently asked</h2></div></Reveal>
          <Faq />
        </div>
      </section>
    </>
  );
}
