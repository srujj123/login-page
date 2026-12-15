// Shared animated building blocks for the login and sign-up pages.
// Uses the Motion library:  npm install motion
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';

const EASE_OUT = [0.22, 1, 0.36, 1];

// Card: fades and slides up, then reveals its contents one after another
export const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: EASE_OUT, staggerChildren: 0.05, delayChildren: 0.1 },
  },
  exit: { opacity: 0, y: -16, scale: 0.98, transition: { duration: 0.2, ease: 'easeIn' } },
};

// Each row inside the card
export const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
};

/** Shakes the card side to side, e.g. after a wrong password. */
export function useShake() {
  const [scope, animate] = useAnimate();
  const reduceMotion = useReducedMotion();
  const shake = () => {
    if (reduceMotion || !scope.current) return;
    animate(scope.current, { x: [0, -10, 10, -7, 7, -3, 3, 0] }, { duration: 0.45 });
  };
  return [scope, shake];
}

/** The page background plus the animated card. */
export function AuthCard({ title, subtitle, shakeRef, children }) {
  return (
    <div className="login-page">
      <motion.main
        className="login-card"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        {/* Shake runs on this inner wrapper so it doesn't fight the card's own animation */}
        <div ref={shakeRef}>
          <motion.h1 variants={itemVariants}>{title}</motion.h1>
          <motion.p className="login-sub" variants={itemVariants}>{subtitle}</motion.p>
          {children}
        </div>
      </motion.main>
    </div>
  );
}

/** One row of the card that joins the staggered entrance. */
export function Item({ as = 'div', className, children }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={itemVariants}>
      {children}
    </Tag>
  );
}

/** Error text under a field that slides in and fades out. */
export function FieldError({ id, message }) {
  return (
    <div id={id} className="login-error">
      <AnimatePresence mode="wait" initial={false}>
        {message && (
          <motion.span
            key={message}
            style={{ display: 'block' }}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {message}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The error / success box at the top of the form. It grows open and shrinks closed. */
export function FormAlert({ status }) {
  return (
    <div role="alert" aria-live="polite">
      <AnimatePresence initial={false}>
        {status.type && (
          <motion.div
            key={status.type + status.message}
            style={{ overflow: 'hidden' }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
          >
            <div className={`login-alert ${status.type === 'success' ? 'success' : ''}`}>
              {status.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Main button: grows slightly on hover, presses in on click, spinner slides in while loading. */
export function SubmitButton({ loading, label, loadingLabel }) {
  return (
    <motion.button
      type="submit"
      className="login-submit"
      disabled={loading}
      variants={itemVariants}
      whileHover={loading ? undefined : { scale: 1.02 }}
      whileTap={loading ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
    >
      <AnimatePresence initial={false}>
        {loading && (
          <motion.span
            className="login-spinner"
            aria-hidden="true"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 16 }}
            exit={{ opacity: 0, width: 0 }}
          />
        )}
      </AnimatePresence>
      <span>{loading ? loadingLabel : label}</span>
    </motion.button>
  );
}
