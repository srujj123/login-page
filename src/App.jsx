import { useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import LoginPage from './LoginPage';
import SignupPage from './SignupPage';
import HomePage from './HomePage';
import ForgotPasswordPage from './ForgotPasswordPage';

export default function App() {
  const [page, setPage] = useState('login'); // 'login' | 'signup' | 'forgot' | 'home'
  const [user, setUser] = useState(null);
  const [forgotEmail, setForgotEmail] = useState('');

  // After signing in or up, leave the success message up briefly, then go home
  function handleAuthenticated(result) {
    setTimeout(() => {
      setUser(result);
      setPage('home');
    }, 700);
  }

  function handleLogOut() {
    // With a real backend, also call your logout endpoint here, e.g.
    // fetch('/api/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setPage('login');
  }

  return (
    // reducedMotion="user": people who turned on "reduce motion" in their OS get fades only, no sliding
    <MotionConfig reducedMotion="user">
      {/* mode="wait": the old page finishes leaving before the new one comes in */}
      <AnimatePresence mode="wait">
        {page === 'login' && (
          <LoginPage
            key="login"
            onSuccess={handleAuthenticated}
            onSignUpClick={() => setPage('signup')}
            onForgotClick={(email) => {
              setForgotEmail(email);
              setPage('forgot');
            }}
          />
        )}
        {page === 'forgot' && (
          <ForgotPasswordPage
            key="forgot"
            initialEmail={forgotEmail}
            onBackToLogin={() => setPage('login')}
          />
        )}
        {page === 'signup' && (
          <SignupPage
            key="signup"
            onSuccess={handleAuthenticated}
            onLogInClick={() => setPage('login')}
          />
        )}
        {page === 'home' && <HomePage key="home" user={user} onLogOut={handleLogOut} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
