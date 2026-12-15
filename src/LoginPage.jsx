import { useRef, useState } from 'react';
import { AuthCard, FieldError, FormAlert, Item, SubmitButton, useShake } from './AuthUI';
import './LoginPage.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Enter your password.';
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  return errors;
}

// Replace this with your real API call.
async function login({ email, password, remember }) {
  // Real version:
  // const res = await fetch('/api/login', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   credentials: 'include',
  //   body: JSON.stringify({ email, password, remember }),
  // });
  // if (!res.ok) throw new Error('Invalid email or password.');
  // return res.json();

  // Demo only: accepts demo@example.com / password123
  await new Promise((r) => setTimeout(r, 900));
  if (email === 'demo@example.com' && password === 'password123') return { ok: true, email };
  throw new Error('Invalid email or password.');
}

export default function LoginPage({ onSuccess, onSignUpClick, onForgotClick }) {
  const [values, setValues] = useState({ email: '', password: '', remember: false });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' }); // 'error' | 'success'
  const [loading, setLoading] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [cardRef, shake] = useShake();

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    // Once a field has been visited, re-check it as the user types
    if (touched[name]) setErrors(validate(next));
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    if (values[name]) setErrors(validate(values));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: null, message: '' });
    setTouched({ email: true, password: true });

    const errs = validate(values);
    setErrors(errs);
    if (errs.email || errs.password) {
      shake();
      return (errs.email ? emailRef : passwordRef).current?.focus();
    }

    setLoading(true);
    try {
      const result = await login(values);
      setStatus({ type: 'success', message: 'Signed in! Redirecting…' });
      onSuccess?.(result);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Something went wrong. Please try again.' });
      setValues((v) => ({ ...v, password: '' }));
      shake();
      passwordRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to your account" shakeRef={cardRef}>
      <FormAlert status={status} />

      <form onSubmit={handleSubmit} noValidate>
        <Item className="login-field">
          <label htmlFor="email">Email</label>
          <input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="email-error"
          />
          <FieldError id="email-error" message={errors.email} />
        </Item>

        <Item className="login-field">
          <div className="login-row">
            <label htmlFor="password">Password</label>
            <a
              href="/forgot-password"
              onClick={(e) => {
                if (onForgotClick) {
                  e.preventDefault();
                  onForgotClick(values.email); // carry over whatever email was typed
                }
              }}
            >
              Forgot password?
            </a>
          </div>
          <div className="login-input-wrap">
            <input
              ref={passwordRef}
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(errors.password)}
              aria-describedby="password-error"
            />
            <button
              type="button"
              className="login-toggle"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <FieldError id="password-error" message={errors.password} />
        </Item>

        <Item className="login-remember">
          <input
            id="remember"
            name="remember"
            type="checkbox"
            checked={values.remember}
            onChange={handleChange}
          />
          <label htmlFor="remember">Keep me signed in</label>
        </Item>

        <SubmitButton loading={loading} label="Sign in" loadingLabel="Signing in…" />
      </form>

      <Item as="p" className="login-footer">
        Don&apos;t have an account?{' '}
        <a
          href="/signup"
          onClick={(e) => {
            if (onSignUpClick) {
              e.preventDefault();
              onSignUpClick();
            }
          }}
        >
          Sign up
        </a>
      </Item>
    </AuthCard>
  );
}
