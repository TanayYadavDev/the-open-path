import { useId, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export function RegisterPage() {
  const { isAuthenticated, register, loading } = useAuth();
  const navigate = useNavigate();

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [needs, setNeeds] = useState({
    usesWheelchair: false,
    needsRamp: false,
    avoidsStairs: false,
    needsLift: false,
  });
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const toggleNeed = (key) => {
    setNeeds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        accessibilityNeeds: needs,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create your account right now.');
    }
  };

  return (
    <div className="auth-page">
      <main className="auth-card">
        <img
          src="/logo.png"
          alt="The Open Path logo"
          className="auth-logo"
        />

        <h1 className="auth-title">Create your account</h1>
        <p className="auth-tagline">Accessible Campus Navigation</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-alert" role="alert" aria-live="polite">
              {error}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor={nameId} className="auth-field__label">
              Full Name
            </label>
            <input
              id={nameId}
              className="auth-field__input"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Aarav Verma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <details className="auth-details">
            <summary className="auth-details__summary">
              Accessibility preferences (optional)
            </summary>
            <div className="auth-details__list">
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={needs.usesWheelchair}
                  onChange={() => toggleNeed('usesWheelchair')}
                />
                <span>Uses a wheelchair</span>
              </label>
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={needs.needsRamp}
                  onChange={() => toggleNeed('needsRamp')}
                />
                <span>Needs step-free ramp access</span>
              </label>
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={needs.avoidsStairs}
                  onChange={() => toggleNeed('avoidsStairs')}
                />
                <span>Prefers to avoid stairs</span>
              </label>
              <label className="auth-checkbox">
                <input
                  type="checkbox"
                  checked={needs.needsLift}
                  onChange={() => toggleNeed('needsLift')}
                />
                <span>Needs lift / elevator access</span>
              </label>
            </div>
          </details>

          <button
            type="submit"
            className="auth-primary-btn"
            disabled={loading}
            aria-busy={loading || undefined}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-toggle">
          Already have an account?{' '}
          <Link to="/login" className="auth-toggle__link">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}
