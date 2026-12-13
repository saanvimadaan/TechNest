import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Field from '../components/checkout/Field';
import Profile from '../components/Profile';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { validateLoginForm, validateSignupForm } from '../utils/validators';

const GoogleIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" /></svg>;

export default function Login() {
  useDocumentTitle('Account');
  const { user, login, register, loginWithProvider } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [tab, setTab] = useState('login');
  const [alert, setAlert] = useState(from && !user ? { text: 'Please log in or create an account to continue.', error: false } : null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '', remember: true });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', agree: true });
  const [errors, setErrors] = useState({});

  const switchTab = (t) => { setTab(t); setErrors({}); setAlert(null); };
  const afterAuth = (message) => {
    showToast(message);
    if (from) navigate(from, { replace: true });
  };

  if (user) {
    return (
      <div className="auth-wrap"><Profile /></div>
    );
  }

  const submitLogin = (e) => {
    e.preventDefault();
    const errs = validateLoginForm(loginForm);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = login(loginForm.email, loginForm.password, loginForm.remember);
    if (res.success) afterAuth(`Welcome back, ${res.user.name}!`);
    else setAlert({ text: res.message, error: true });
  };

  const submitSignup = (e) => {
    e.preventDefault();
    const errs = validateSignupForm(signupForm);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = register(signupForm.name, signupForm.email, signupForm.password, true);
    if (res.success) afterAuth(`Account created! Welcome, ${res.user.name.split(' ')[0]}`);
    else setAlert({ text: res.message, error: true });
  };

  const provider = (name, label) => { loginWithProvider(name); afterAuth(`Signed in with ${label} Demo`); };
  const forgot = (e) => {
    e.preventDefault();
    showToast(loginForm.email.trim() ? `Password reset instructions sent to ${loginForm.email.trim()}` : 'Enter your email above first');
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'login'} className={`auth-tab${tab === 'login' ? ' active' : ''}`} onClick={() => switchTab('login')}>Log in</button>
          <button type="button" role="tab" aria-selected={tab === 'signup'} className={`auth-tab${tab === 'signup' ? ' active' : ''}`} onClick={() => switchTab('signup')}>Sign up</button>
        </div>

        {alert && (
          <div role="alert" style={{ padding: 12, marginBottom: 14, borderRadius: 10, fontSize: 13, fontWeight: 600, background: alert.error ? 'var(--coral-soft)' : 'rgba(74,222,128,0.15)', color: alert.error ? 'var(--coral)' : 'var(--good)', border: `1px solid ${alert.error ? 'rgba(255,122,122,0.3)' : 'rgba(74,222,128,0.3)'}` }}>{alert.text}</div>
        )}

        {tab === 'login' ? (
          <form className="auth-form active" onSubmit={submitLogin} noValidate aria-label="Log in">
            <Field label="Email address" error={errors.email}>{(p) => <input type="email" placeholder="you@email.com" autoComplete="email" {...p} value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} />}</Field>
            <Field label="Password" error={errors.password}>{(p) => <input type="password" placeholder="••••••••" autoComplete="current-password" {...p} value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />}</Field>
            <div className="auth-meta">
              <label className="check-row"><input type="checkbox" checked={loginForm.remember} onChange={(e) => setLoginForm({ ...loginForm, remember: e.target.checked })} /> Remember me</label>
              <a href="#forgot" onClick={forgot}>Forgot password?</a>
            </div>
            <button type="submit" className="btn btn-primary">Log in</button>
          </form>
        ) : (
          <form className="auth-form active" onSubmit={submitSignup} noValidate aria-label="Sign up">
            <Field label="Full name" error={errors.name}>{(p) => <input type="text" placeholder="Your name" autoComplete="name" {...p} value={signupForm.name} onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })} />}</Field>
            <Field label="Email address" error={errors.email}>{(p) => <input type="email" placeholder="you@email.com" autoComplete="email" {...p} value={signupForm.email} onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })} />}</Field>
            <Field label="Password" error={errors.password}>{(p) => <input type="password" placeholder="At least 6 characters" autoComplete="new-password" {...p} value={signupForm.password} onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })} />}</Field>
            <div className="auth-meta">
              <label className="check-row"><input type="checkbox" checked={signupForm.agree} onChange={(e) => setSignupForm({ ...signupForm, agree: e.target.checked })} /> I agree to the Terms &amp; Privacy Policy</label>
            </div>
            {errors.agree && <div className="field-error" role="alert">{errors.agree}</div>}
            <button type="submit" className="btn btn-primary">Create account</button>
          </form>
        )}

        <div className="auth-divider">or continue with</div>
        <div className="social-auth">
          <button type="button" onClick={() => provider('google', 'Google')}><GoogleIcon />Continue with Google Demo</button>
          <button type="button" onClick={() => provider('apple', 'Apple')}>Continue with Apple Demo</button>
        </div>
        <div className="auth-foot">
          {tab === 'login'
            ? <>New to TechNest? <a href="#signup" onClick={(e) => { e.preventDefault(); switchTab('signup'); }}>Create an account</a></>
            : <>Already have an account? <a href="#login" onClick={(e) => { e.preventDefault(); switchTab('login'); }}>Log in</a></>}
        </div>
      </div>
    </div>
  );
}
