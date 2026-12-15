import { motion } from 'motion/react';
import './LoginPage.css'; // shared color palette
import './HomePage.css';

// Page: children appear one after another; the whole page fades out on log out
const pageVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

// Each block springs up into place
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 24 } },
};

// The check badge pops in with a bounce
const badgeVariants = {
  hidden: { opacity: 0, scale: 0.4 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 14 } },
};

/** Two soft colored blobs that drift slowly in the background. */
function Blobs() {
  return (
    <div className="home-blobs" aria-hidden="true">
      <motion.span
        className="home-blob one"
        animate={{ x: [0, 60, -30, 0], y: [0, -40, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className="home-blob two"
        animate={{ x: [0, -50, 35, 0], y: [0, 35, -25, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/** Circle and tick that draw themselves in. */
function SuccessCheck() {
  return (
    <motion.div className="home-check" variants={badgeVariants}>
      <svg viewBox="0 0 52 52" aria-hidden="true">
        <motion.circle
          cx="26"
          cy="26"
          r="23"
          fill="none"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 }}
        />
        <motion.path
          d="M15 27 l7 7 l15 -15"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut', delay: 0.85 }}
        />
      </svg>
    </motion.div>
  );
}

export default function HomePage({ user, onLogOut }) {
  const name = user?.name || user?.email?.split('@')[0] || 'there';

  return (
    <motion.div
      className="login-page home-page"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <Blobs />

      <div className="home-content">
        <SuccessCheck />
        <motion.h1 variants={itemVariants}>You&apos;re signed in</motion.h1>
        <motion.p className="home-sub" variants={itemVariants}>
          Welcome, {name}! This is your home page.
        </motion.p>

        {/* Placeholder tiles: they lift up when you hover over them */}
        <div className="home-grid">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="home-tile"
              variants={itemVariants}
              whileHover={{ y: -6, boxShadow: '0 16px 30px rgba(0, 0, 0, 0.12)' }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <div className="home-skeleton w60" />
              <div className="home-skeleton w90" />
              <div className="home-skeleton w75" />
            </motion.div>
          ))}
        </div>

        <motion.button
          type="button"
          className="home-logout"
          variants={itemVariants}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={onLogOut}
        >
          Log out
        </motion.button>
      </div>
    </motion.div>
  );
}
