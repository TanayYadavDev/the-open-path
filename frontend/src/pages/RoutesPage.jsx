import { useState } from 'react';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState } from '../components/ui';
import './Pages.css';

export function RoutesPage() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [previewState, setPreviewState] = useState('empty');

  const handleFindRoute = (event) => {
    event.preventDefault();
    setPreviewState('empty');
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Accessible Route Finder</h1>
          <p className="page-subtitle">
            Plan step-free campus paths around MNNIT Allahabad avoiding active barriers.
          </p>
        </div>
        <Badge variant="primary">Baseline shell</Badge>
      </div>

      <div className="grid-2">
        <Card title="Select endpoints" subtitle="Choose start and destination campus locations.">
          <form className="form-grid" onSubmit={handleFindRoute}>
            <Input
              as="select"
              label="Starting point"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            >
              <option value="">Select starting location</option>
              <option value="main-gate">Main Gate</option>
              <option value="central-library">Central Library</option>
              <option value="malviya-hostel">Malviya Hostel</option>
            </Input>

            <Input
              as="select"
              label="Destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            >
              <option value="">Select destination</option>
              <option value="academic-block">Academic Block</option>
              <option value="admin-building">Administrative Building</option>
              <option value="health-centre">Health Centre</option>
            </Input>

            <Button type="submit" variant="primary">
              Find accessible route
            </Button>
          </form>
        </Card>

        <Card title="Route guidance" subtitle="Step-by-step directions and barrier checks">
          <div className="stack">
            <div className="state-switch" aria-label="Preview feedback states">
              <Button
                size="sm"
                variant={previewState === 'empty' ? 'primary' : 'secondary'}
                onClick={() => setPreviewState('empty')}
              >
                Empty state
              </Button>
              <Button
                size="sm"
                variant={previewState === 'loading' ? 'primary' : 'secondary'}
                onClick={() => setPreviewState('loading')}
              >
                Loading state
              </Button>
              <Button
                size="sm"
                variant={previewState === 'error' ? 'primary' : 'secondary'}
                onClick={() => setPreviewState('error')}
              >
                Error state
              </Button>
            </div>

            {previewState === 'loading' && (
              <LoadingState message="Computing step-free path..." />
            )}
            {previewState === 'error' && (
              <ErrorState
                title="Route calculation unavailable"
                message="Campus pathway graph integration will be added in the next milestone."
                onRetry={() => setPreviewState('empty')}
              />
            )}
            {previewState === 'empty' && (
              <EmptyState
                title="No route selected yet"
                message="Pick an origin and destination to preview accessible pathfinding once routing is enabled."
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
