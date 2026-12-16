import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Input } from '../components/ui';
import './AuthPages.css';

export function LoginPage() {
  const { isAuthenticated, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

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

        <h2 style={{ marginBottom: 'var(--space-1)' }}>Sign in</h2>
        <p className="page-subtitle" style={{ marginBottom: 'var(--space-5)' }}>
          Access barrier reporting and personalized campus navigation.
        </p>

        <form className="auth-page__form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-page__alert" role="alert">
              {error}
            </div>
          )}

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
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" fullWidth loading={loading}>
            Sign in
          </Button>
        </form>

        <div className="auth-page__footer">
          New to The Open Path? <Link to="/register">Create an account</Link>
        </div>
      </Card>

      <div className="auth-page__back">
        <Link to="/">Return to campus map</Link>
      </div>
    </div>
  );
}
