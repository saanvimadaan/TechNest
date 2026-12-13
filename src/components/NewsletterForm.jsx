import { useState } from 'react';
import Reveal from './Reveal';
import { validateEmail } from '../utils/validators';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    const err = validateEmail(email);
    setError(err);
    if (err) { setDone(''); return; }
    setDone(`You're in! Confirmation sent to ${email.trim()}`);
    setEmail('');
  };

  return (
    <section className="section">
      <div className="wrap">
        <Reveal className="news-box">
          <span className="eyebrow">STAY IN THE LOOP</span>
          <h2>Join the Nest</h2>
          <p>Early access to drops, restocks, and deals — one email a week, unsubscribe whenever.</p>
          <form className="news-form" onSubmit={onSubmit} noValidate aria-label="Newsletter signup">
            <input
              type="email"
              placeholder="you@email.com"
              aria-label="Email address"
              aria-invalid={Boolean(error)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
          <div className={`form-note${done || error ? ' show' : ''}`} role="status" style={error ? { color: 'var(--coral)' } : undefined}>
            {error || done}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
