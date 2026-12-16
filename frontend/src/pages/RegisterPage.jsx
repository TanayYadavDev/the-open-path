import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input } from '../components/ui';
import './AuthPages.css';

export function RegisterPage() {
  const { isAuthenticated, register, loading } = useAuth();
  const navigate = useNavigate();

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
      <Card className="auth-page__card">
        <div className="auth-page__brand">
          <span className="auth-page__mark" aria-hidden="true">
            OP
          </span>
          <div>
            <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 0 }}>The Open Path</h1>
            <p className="page-subtitle" style={{ fontSize: 'var(--text-sm)' }}>
              MNNIT Allahabad Campus Accessibility
            </p>
          </div>
        </div>

        <h2 style={{ marginBottom: 'var(--space-1)' }}>Create an account</h2>
        <p className="page-subtitle" style={{ marginBottom: 'var(--space-5)' }}>
          Set your accessibility preferences to tailor campus routes.
        </p>

        <form className="auth-page__form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-page__alert" role="alert">
              {error}
            </div>
          )}

          <Input
            label="Full name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Aarav Verma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Email address"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="student@mnnit.ac.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            helperText="Minimum 6 characters."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <fieldset className="auth-page__fieldset">
            <legend className="auth-page__legend">Accessibility preferences (optional)</legend>
            <label className="auth-page__checkbox">
              <input
                type="checkbox"
                checked={needs.usesWheelchair}
                onChange={() => toggleNeed('usesWheelchair')}
              />
              <span>Uses a wheelchair</span>
            </label>
            <label className="auth-page__checkbox">
              <input
                type="checkbox"
                checked={needs.needsRamp}
                onChange={() => toggleNeed('needsRamp')}
              />
              <span>Needs step-free ramp access</span>
            </label>
            <label className="auth-page__checkbox">
              <input
                type="checkbox"
                checked={needs.avoidsStairs}
                onChange={() => toggleNeed('avoidsStairs')}
              />
              <span>Prefers to avoid stairs</span>
            </label>
            <label className="auth-page__checkbox">
              <input
                type="checkbox"
                checked={needs.needsLift}
                onChange={() => toggleNeed('needsLift')}
              />
              <span>Needs lift / elevator access</span>
            </label>
          </fieldset>

          <Button type="submit" variant="primary" fullWidth loading={loading}>
            Create account
          </Button>
        </form>

        <div className="auth-page__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </Card>

      <div className="auth-page__back">
        <Link to="/">Return to campus map</Link>
      </div>
    </div>
  );
}
