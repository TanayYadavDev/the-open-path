import { useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function LoginPage() {
  const { isAuthenticated, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [googleNotice, setGoogleNotice] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Check your credentials.');
    }
  };

  const handleGoogleClick = () => {
    // TODO: Wire real Google OAuth flow
    setGoogleNotice(true);
  };

  return (
    <div className="auth-page">
      <main className="auth-card">
        <img
          src="/logo.png"
          alt="The Open Path logo"
          className="auth-logo"
        />

        <h1 className="auth-title">Welcome to The Open Path</h1>
        <p className="auth-tagline">Accessible Campus Navigation</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-alert" role="alert" aria-live="polite">
              {error}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor={emailId} className="auth-field__label">
              Email Address
            </label>
            <input
              id={emailId}
              className="auth-field__input"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="student@mnnit.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor={passwordId} className="auth-field__label">
              Password
            </label>
            <input
              id={passwordId}
              className="auth-field__input"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-primary-btn"
            disabled={loading}
            aria-busy={loading || undefined}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="auth-divider" aria-hidden="true">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="auth-google-btn"
          onClick={handleGoogleClick}
        >
          <GoogleLogo />
          <span>Sign in with Google</span>
        </button>

        {googleNotice && (
          <p className="auth-google-note" aria-live="polite">
            Google sign-in coming soon
          </p>
        )}

        <p className="auth-toggle">
          New here?{' '}
          <Link to="/register" className="auth-toggle__link">
            Create account
          </Link>
        </p>
      </main>
    </div>
  );
}
