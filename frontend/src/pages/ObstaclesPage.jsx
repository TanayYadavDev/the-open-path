import { useState } from 'react';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState } from '../components/ui';
import './Pages.css';

export function ObstaclesPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewState, setViewState] = useState('empty');

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reported Obstacles</h1>
          <p className="page-subtitle">
            Community-verified campus barriers, confirmation votes, and resolution updates.
          </p>
        </div>
        <div className="row-wrap">
          <Badge variant="pending">Pending</Badge>
          <Badge variant="resolved">Resolved</Badge>
        </div>
      </div>

      <Card>
        <div className="filter-bar">
          <div className="filter-bar__field">
            <Input
              as="select"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </Input>
          </div>

          <div className="filter-bar__field">
            <Input
              as="select"
              label="Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              <option value="blocked_path">Blocked path</option>
              <option value="broken_ramp">Broken ramp</option>
              <option value="broken_lift">Broken lift</option>
              <option value="construction">Construction</option>
              <option value="other">Other</option>
            </Input>
          </div>

          <div className="state-switch">
            <Button
              size="sm"
              variant={viewState === 'empty' ? 'primary' : 'secondary'}
              onClick={() => setViewState('empty')}
            >
              Empty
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
        </div>
      </Card>

      {viewState === 'loading' && <LoadingState message="Loading reported obstacles..." />}
      {viewState === 'error' && (
        <ErrorState
          title="Unable to load obstacle feed"
          message="Community obstacle feed wiring will be completed in the next step."
          onRetry={() => setViewState('empty')}
        />
      )}
      {viewState === 'empty' && (
        <EmptyState
          title="No obstacles to display yet"
          message="This shell will display community obstacle cards with confirm/dispute voting and photos."
        />
      )}
    </div>
  );
}
