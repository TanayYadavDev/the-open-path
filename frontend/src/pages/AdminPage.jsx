import { useState } from 'react';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState } from '../components/ui';
import './Pages.css';

export function AdminPage() {
  const [viewState, setViewState] = useState('empty');

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Review Queue</h1>
          <p className="page-subtitle">
            Review reported barriers, mark obstacles resolved, and maintain campus location data.
          </p>
        </div>
        <Badge variant="primary">Admin only</Badge>
      </div>

      <Card title="Moderation overview" subtitle="Queue states shell">
        <div className="stack">
          <div className="state-switch">
            <Button
              size="sm"
              variant={viewState === 'empty' ? 'primary' : 'secondary'}
              onClick={() => setViewState('empty')}
            >
              Empty queue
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

          {viewState === 'loading' && <LoadingState message="Loading moderation queue..." />}
          {viewState === 'error' && (
            <ErrorState
              title="Queue unavailable"
              message="Admin moderation actions will be connected in the admin dashboard step."
              onRetry={() => setViewState('empty')}
            />
          )}
          {viewState === 'empty' && (
            <EmptyState
              title="No pending reviews in baseline shell"
              message="Administrators will approve, resolve, or remove obstacle reports and manage locations here."
            />
          )}
        </div>
      </Card>
    </div>
  );
}
