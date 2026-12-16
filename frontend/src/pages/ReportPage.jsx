import { useState } from 'react';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState } from '../components/ui';
import './Pages.css';

export function ReportPage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('blocked_path');
  const [latitude, setLatitude] = useState('25.4920');
  const [longitude, setLongitude] = useState('81.8660');
  const [description, setDescription] = useState('');
  const [statusState, setStatusState] = useState('idle');

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatusState('empty');
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Report a Campus Barrier</h1>
          <p className="page-subtitle">
            Flag broken ramps, out-of-service lifts, construction, or blocked walkways with photos.
          </p>
        </div>
        <Badge variant="primary">Baseline shell</Badge>
      </div>

      <div className="grid-2">
        <Card title="Barrier report form" subtitle="Protected submission shell ready for wiring.">
          <form className="form-grid" onSubmit={handleSubmit}>
            <Input
              label="Barrier title"
              placeholder="e.g., West Academic ramp blocked by scaffolding"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <Input
              as="select"
              label="Barrier category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="blocked_path">Blocked path</option>
              <option value="broken_ramp">Broken ramp</option>
              <option value="broken_lift">Broken lift</option>
              <option value="construction">Construction</option>
              <option value="other">Other</option>
            </Input>

            <div className="grid-2">
              <Input
                label="Latitude"
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                required
              />
              <Input
                label="Longitude"
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                required
              />
            </div>

            <Input
              as="textarea"
              label="Description"
              placeholder="Describe the obstruction and any alternate detour nearby."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <Input
              label="Photo evidence (optional)"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              helperText="JPEG, PNG, WebP, or GIF up to 5MB."
            />

            <Button type="submit" variant="primary">
              Submit barrier report
            </Button>
          </form>
        </Card>

        <Card title="Submission status" subtitle="Form states preview">
          <div className="stack">
            <div className="state-switch">
              <Button
                size="sm"
                variant={statusState === 'idle' ? 'primary' : 'secondary'}
                onClick={() => setStatusState('idle')}
              >
                Ready state
              </Button>
              <Button
                size="sm"
                variant={statusState === 'loading' ? 'primary' : 'secondary'}
                onClick={() => setStatusState('loading')}
              >
                Uploading state
              </Button>
              <Button
                size="sm"
                variant={statusState === 'error' ? 'primary' : 'secondary'}
                onClick={() => setStatusState('error')}
              >
                Error state
              </Button>
            </div>

            {statusState === 'loading' && (
              <LoadingState message="Uploading photo and saving report..." />
            )}
            {statusState === 'error' && (
              <ErrorState
                title="Submission failed"
                message="Report upload wiring will be connected in the obstacle reporting feature step."
                onRetry={() => setStatusState('idle')}
              />
            )}
            {(statusState === 'idle' || statusState === 'empty') && (
              <EmptyState
                title="Ready for barrier reports"
                message="This layout is wired to the design system and will post multipart FormData to /api/obstacles."
              />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
