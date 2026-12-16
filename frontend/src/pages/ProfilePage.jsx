import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState } from '../components/ui';
import './Pages.css';

export function ProfilePage() {
  const { user } = useAuth();
  const [needs, setNeeds] = useState({
    usesWheelchair: Boolean(user?.accessibilityNeeds?.usesWheelchair),
    needsRamp: Boolean(user?.accessibilityNeeds?.needsRamp),
    avoidsStairs: Boolean(user?.accessibilityNeeds?.avoidsStairs),
    needsLift: Boolean(user?.accessibilityNeeds?.needsLift),
    notes: user?.accessibilityNeeds?.notes || '',
  });
  const [viewState, setViewState] = useState('idle');

  const toggle = (key) => {
    setNeeds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Accessibility Profile</h1>
          <p className="page-subtitle">
            Manage your mobility and campus navigation preferences.
          </p>
        </div>
        <Badge variant="primary">{user?.role || 'user'}</Badge>
      </div>

      <div className="grid-2">
        <Card
          title={user?.name || 'Member profile'}
          subtitle={user?.email || 'Signed-in account'}
        >
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              setViewState('idle');
            }}
          >
            <div className="checkbox-grid">
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={needs.usesWheelchair}
                  onChange={() => toggle('usesWheelchair')}
                />
                <span>Uses wheelchair</span>
              </label>
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={needs.needsRamp}
                  onChange={() => toggle('needsRamp')}
                />
                <span>Needs ramp access</span>
              </label>
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={needs.avoidsStairs}
                  onChange={() => toggle('avoidsStairs')}
                />
                <span>Avoids stairs</span>
              </label>
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={needs.needsLift}
                  onChange={() => toggle('needsLift')}
                />
                <span>Needs lift</span>
              </label>
            </div>

            <Input
              as="textarea"
              label="Additional accessibility notes"
              placeholder="Any specific path surface, slope, or assistance notes..."
              value={needs.notes}
              onChange={(e) => setNeeds((prev) => ({ ...prev, notes: e.target.value }))}
            />

            <Button type="submit" variant="primary">
              Save preferences
            </Button>
          </form>
        </Card>

        <Card title="Profile sync status" subtitle="State feedback shell">
          <div className="stack">
            <div className="state-switch">
              <Button
                size="sm"
                variant={viewState === 'idle' ? 'primary' : 'secondary'}
                onClick={() => setViewState('idle')}
              >
                Ready
              </Button>
              <Button
                size="sm"
                variant={viewState === 'loading' ? 'primary' : 'secondary'}
                onClick={() => setViewState('loading')}
              >
                Loading
              </Button>
              <Button
                size="sm"
                variant={viewState === 'error' ? 'primary' : 'secondary'}
                onClick={() => setViewState('error')}
              >
                Error
              </Button>
            </div>

            {viewState === 'loading' && <LoadingState message="Saving accessibility profile..." />}
            {viewState === 'error' && (
              <ErrorState
                title="Could not update preferences"
                message="Profile PUT /api/auth/me persistence will be wired in the profile feature step."
                onRetry={() => setViewState('idle')}
              />
            )}
            {viewState === 'idle' && (
              <EmptyState
                title="Preferences loaded from session"
                message="Changes made here will sync to your user record via PUT /api/auth/me."
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
