import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthCard, FieldError, FormAlert, Item, SubmitButton, useShake } from './AuthUI';
import './LoginPage.css'; // shares the same styles and color palette

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns 0–4: how many of the strength rules the password meets
function passwordScore(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
  return score;
}
const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

function validate({ name, email, password, confirm, terms }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Enter your name.';

  if (!email.trim()) errors.email = 'Enter your email.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Create a password.';
  else if (password.length < 8) errors.password = 'Use at least 8 characters.';
  else if (passwordScore(password) < 2) errors.password = 'Add upper and lower case letters or a number.';

  if (!confirm) errors.confirm = 'Re-enter your password.';
  else if (confirm !== password) errors.confirm = "Passwords don't match.";

  if (!terms) errors.terms = 'You need to accept the terms to continue.';
  return errors;
}

// Replace this with your real API call.
async function signup({ name, email, password }) {
  // Real version:
  // const res = await fetch('/api/signup', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   credentials: 'include',
  //   body: JSON.stringify({ name, email, password }),
  // });
  // if (res.status === 409) throw new Error('An account with this email already exists.');
  // if (!res.ok) throw new Error('Could not create your account. Please try again.');
  // return res.json();

  // Demo only: pretends demo@example.com is already taken
  await new Promise((r) => setTimeout(r, 900));
  if (email === 'demo@example.com') throw new Error('An account with this email already exists.');
  return { ok: true, name };
}

const FIELD_ORDER = ['name', 'email', 'password', 'confirm', 'terms'];

export default function SignupPage({ onSuccess, onLogInClick }) {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [loading, setLoading] = useState(false);
  const [cardRef, shake] = useShake();

  const refs = {
    name: useRef(null),
    email: useRef(null),
    password: useRef(null),
    confirm: useRef(null),
    terms: useRef(null),
  };

  const score = passwordScore(values.password);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    if (touched[name] || (name === 'password' && touched.confirm)) setErrors(validate(next));
  }

  function handleBlur(e) {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    if (values[name]) setErrors(validate(values));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: null, message: '' });
    setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));

    const errs = validate(values);
    setErrors(errs);
    const firstBad = FIELD_ORDER.find((f) => errs[f]);
    if (firstBad) {
      shake();
      return refs[firstBad].current?.focus();
    }

    setLoading(true);
    try {
      const result = await signup(values);
      setStatus({ type: 'success', message: 'Account created! Redirecting…' });
      onSuccess?.(result);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Something went wrong. Please try again.' });
      shake();
    } finally {
      setLoading(false);
    }
  }

  function goToLogin(e) {
    if (onLogInClick) {
      e.preventDefault();
      onLogInClick();
    }
  }

  // Shows an error only after the field has been visited or the form submitted
  const err = (field) => (touched[field] ? errors[field] : undefined);

  return (
    <AuthCard title="Create your account" subtitle="It only takes a minute" shakeRef={cardRef}>
      <FormAlert status={status} />

      <form onSubmit={handleSubmit} noValidate>
        <Item className="login-field">
          <label htmlFor="name">Full name</label>
          <input
            ref={refs.name}
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(err('name'))}
            aria-describedby="name-error"
          />
          <FieldError id="name-error" message={err('name')} />
        </Item>

        <Item className="login-field">
          <label htmlFor="email">Email</label>
          <input
            ref={refs.email}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(err('email'))}
            aria-describedby="email-error"
          />
          <FieldError id="email-error" message={err('email')} />
        </Item>

        <Item className="login-field">
          <label htmlFor="password">Password</label>
          <div className="login-input-wrap">
            <input
              ref={refs.password}
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(err('password'))}
              aria-describedby="password-strength password-error"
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

          {/* Strength meter: slides open when typing starts, bars fill one by one */}
          <AnimatePresence initial={false}>
            {values.password && (
              <motion.div
                className="strength"
                data-score={score}
                id="password-strength"
                style={{ overflow: 'hidden' }}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="strength-bars" aria-hidden="true">
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i}>
                      <motion.span
                        className="strength-fill"
                        initial={false}
                        animate={{ scaleX: i <= score ? 1 : 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                      />
                    </span>
                  ))}
                </div>
                <span className="strength-label">{STRENGTH_LABELS[score]}</span>
              </motion.div>
            )}
          </AnimatePresence>
          <FieldError id="password-error" message={err('password')} />
        </Item>

        <Item className="login-field">
          <label htmlFor="confirm">Confirm password</label>
          <input
            ref={refs.confirm}
            id="confirm"
            name="confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={values.confirm}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(err('confirm'))}
            aria-describedby="confirm-error"
          />
          <FieldError id="confirm-error" message={err('confirm')} />
        </Item>

        <Item className="login-remember terms">
          <input
            ref={refs.terms}
            id="terms"
            name="terms"
            type="checkbox"
            checked={values.terms}
            onChange={handleChange}
            aria-invalid={Boolean(err('terms'))}
            aria-describedby="terms-error"
          />
          <label htmlFor="terms">
            I agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>
          </label>
        </Item>
        <div className="terms-error">
          <FieldError id="terms-error" message={err('terms')} />
        </div>

        <SubmitButton loading={loading} label="Create account" loadingLabel="Creating account…" />
      </form>

      <Item as="p" className="login-footer">
        Already have an account?{' '}
        <a href="/login" onClick={goToLogin}>Log in</a>
      </Item>
    </AuthCard>
  );
}
