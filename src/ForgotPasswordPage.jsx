import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthCard, FieldError, FormAlert, Item, SubmitButton, useShake } from './AuthUI';
import './LoginPage.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email) {
  if (!email.trim()) return 'Enter your email.';
  if (!EMAIL_RE.test(email)) return 'Enter a valid email address.';
  return undefined;
}

// Replace this with your real API call.
async function requestPasswordReset(email) {
  // Real version:
  // const res = await fetch('/api/forgot-password', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ email }),
  // });
  // if (!res.ok) throw new Error('Something went wrong. Please try again.');

  // Demo only: pretend the email was sent
  await new Promise((r) => setTimeout(r, 900));
}

// Swaps between the form and the "check your email" message.
// Uses the same variant names as the card (hidden / visible), so the rows inside
// animate in every time a view appears, not just on the card's first entrance.
const swapVariants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.05 },
  },
  exit: { opacity: 0, x: -24, transition: { duration: 0.2 } },
};
const swap = { variants: swapVariants, initial: 'hidden', animate: 'visible', exit: 'exit' };

/** Envelope that draws itself in, with a little bounce. */
function MailIcon() {
  const draw = (delay) => ({
    initial: { pathLength: 0 },
    animate: { pathLength: 1 },
    transition: { duration: 0.5, ease: 'easeOut', delay },
  });
  return (
    <motion.div
      className="forgot-icon"
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 14 }}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <motion.rect x="6" y="11" width="36" height="26" rx="4" {...draw(0.15)} />
        <motion.path d="M7 13 L24 26 L41 13" {...draw(0.55)} />
      </svg>
    </motion.div>
  );
}

export default function ForgotPasswordPage({ initialEmail = '', onBackToLogin }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState();
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState(null); // email the link was sent to
  const [resent, setResent] = useState(false);

  const emailRef = useRef(null);
  const [cardRef, shake] = useShake();

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: null, message: '' });
    setTouched(true);

    const err = validateEmail(email);
    setError(err);
    if (err) {
      shake();
      return emailRef.current?.focus();
    }

    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
      shake();
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResent(false);
    await requestPasswordReset(sentTo);
    setResent(true);
  }

  function goBack(e) {
    if (onBackToLogin) {
      e.preventDefault();
      onBackToLogin();
    }
  }

  return (
    <AuthCard
      title={sentTo ? 'Check your email' : 'Forgot your password?'}
      subtitle={sentTo ? 'A reset link is on its way' : "No problem. We'll email you a link to reset it."}
      shakeRef={cardRef}
    >
      <AnimatePresence mode="wait">
        {!sentTo ? (
          <motion.div key="form" {...swap}>
            <FormAlert status={status} />
            <form onSubmit={handleSubmit} noValidate>
              <Item className="login-field">
                <label htmlFor="email">Email</label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched) setError(validateEmail(e.target.value));
                  }}
                  onBlur={() => {
                    setTouched(true);
                    if (email) setError(validateEmail(email));
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby="email-error"
                />
                <FieldError id="email-error" message={error} />
              </Item>

              <SubmitButton loading={loading} label="Send reset link" loadingLabel="Sending…" />
            </form>
          </motion.div>
        ) : (
          <motion.div key="sent" className="forgot-sent" {...swap}>
            <MailIcon />
            <p>
              If an account exists for <strong>{sentTo}</strong>, you&apos;ll get an email with a link
              to reset your password. It may take a few minutes to arrive.
            </p>
            <p className="forgot-hint">Don&apos;t see it? Check your spam folder.</p>

            <div className="forgot-actions">
              <motion.button
                type="button"
                className="forgot-link-btn"
                onClick={handleResend}
                whileTap={{ scale: 0.95 }}
              >
                Resend email
              </motion.button>
              <span aria-hidden="true">·</span>
              <button type="button" className="forgot-link-btn" onClick={() => setSentTo(null)}>
                Use a different email
              </button>
            </div>
            <AnimatePresence>
              {resent && (
                <motion.p
                  className="forgot-resent"
                  role="status"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  Sent again!
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <Item as="p" className="login-footer">
        <a href="/login" onClick={goBack}>← Back to log in</a>
      </Item>
    </AuthCard>
  );
}
