import { useCallback, useEffect, useState } from 'react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import apiClient from '../api/client';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Modal,
} from '../components/ui';
import './Pages.css';

// Ensure Leaflet default marker icons resolve properly in Vite builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const CAMPUS_CENTER = [25.492, 81.866];

const CATEGORIES = [
  { value: 'all', label: 'All categories' },
  { value: 'academic', label: 'Academic' },
  { value: 'hostel', label: 'Hostel' },
  { value: 'food', label: 'Food & Dining' },
  { value: 'medical', label: 'Medical' },
  { value: 'sports', label: 'Sports' },
  { value: 'administration', label: 'Administration' },
  { value: 'other', label: 'Other' },
];

export function MapPage() {
  const [locations, setLocations] = useState([]);
  const [category, setCategory] = useState('all');
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);

  const fetchLocations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (wheelchairOnly) params.wheelchairAccessible = 'true';

      const res = await apiClient.get('/locations', { params });
      setLocations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load campus locations.');
    } finally {
      setLoading(false);
    }
  }, [category, wheelchairOnly]);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Campus Accessibility Map</h1>
          <p className="page-subtitle">
            Explore MNNIT Allahabad buildings with ramp, lift, stairs, and wheelchair access info.
          </p>
        </div>
        <Badge variant="primary">{locations.length} places shown</Badge>
      </div>

      <Card>
        <div className="filter-bar">
          <div className="filter-bar__field">
            <Input
              as="select"
              label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Input>
          </div>

          <label className="filter-bar__toggle">
            <input
              type="checkbox"
              checked={wheelchairOnly}
              onChange={(e) => setWheelchairOnly(e.target.checked)}
            />
            <span>Wheelchair accessible only</span>
          </label>

          <Button variant="secondary" onClick={fetchLocations} aria-label="Refresh locations">
            Refresh
          </Button>
        </div>
      </Card>

      {loading ? (
        <LoadingState message="Loading campus locations..." />
      ) : error ? (
        <ErrorState
          title="Could not load locations"
          message={error}
          onRetry={fetchLocations}
        />
      ) : (
        <div className="map-layout">
          <div className="map-frame" aria-label="MNNIT Allahabad campus map">
            <MapContainer
              center={CAMPUS_CENTER}
              zoom={16}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {locations.map((loc) => (
                <Marker
                  key={loc._id}
                  position={[loc.coordinates.latitude, loc.coordinates.longitude]}
                >
                  <Popup>
                    <div className="popup-content">
                      <h3>{loc.name}</h3>
                      <p>{loc.description || 'No description provided.'}</p>
                      <ul>
                        <li>
                          Wheelchair accessible:{' '}
                          <strong>{loc.accessibility?.wheelchairAccessible ? 'Yes' : 'No'}</strong>
                        </li>
                        <li>
                          Ramp: <strong>{loc.accessibility?.hasRamp ? 'Yes' : 'No'}</strong>
                        </li>
                        <li>
                          Lift: <strong>{loc.accessibility?.hasLift ? 'Yes' : 'No'}</strong>
                        </li>
                        <li>
                          Stairs: <strong>{loc.accessibility?.hasStairs ? 'Present' : 'None'}</strong>
                        </li>
                      </ul>
                      {loc.accessibility?.notes && (
                        <p style={{ marginTop: '8px', marginBottom: 0 }}>
                          Note: {loc.accessibility.notes}
                        </p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          <div className="location-list" aria-label="Campus locations list">
            {locations.length === 0 ? (
              <EmptyState
                title="No matching locations"
                message="Try clearing filters or seeding the campus locations dataset."
                actionLabel="Reset filters"
                onAction={() => {
                  setCategory('all');
                  setWheelchairOnly(false);
                }}
              />
            ) : (
              locations.map((loc) => (
                <Card key={loc._id} interactive>
                  <div className="location-item__top">
                    <h2 className="location-item__name">{loc.name}</h2>
                    <Badge variant="neutral">{loc.category}</Badge>
                  </div>
                  {loc.description && (
                    <p className="location-item__desc">{loc.description}</p>
                  )}
                  <div className="badge-group">
                    <Badge
                      variant={
                        loc.accessibility?.wheelchairAccessible ? 'resolved' : 'pending'
                      }
                    >
                      {loc.accessibility?.wheelchairAccessible
                        ? 'Wheelchair accessible'
                        : 'Limited wheelchair access'}
                    </Badge>
                    {loc.accessibility?.hasRamp && <Badge variant="primary">Ramp</Badge>}
                    {loc.accessibility?.hasLift && <Badge variant="primary">Lift</Badge>}
                    {loc.accessibility?.hasStairs && <Badge variant="neutral">Stairs</Badge>}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedLocation(loc)}
                  >
                    Accessibility details
                  </Button>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedLocation)}
        onClose={() => setSelectedLocation(null)}
        title={selectedLocation?.name || 'Location details'}
        footer={
          <Button variant="primary" onClick={() => setSelectedLocation(null)}>
            Done
          </Button>
        }
      >
        {selectedLocation && (
          <div className="stack">
            <div className="badge-group">
              <Badge variant="neutral">{selectedLocation.category}</Badge>
              <Badge
                variant={
                  selectedLocation.accessibility?.wheelchairAccessible
                    ? 'resolved'
                    : 'pending'
                }
              >
                {selectedLocation.accessibility?.wheelchairAccessible
                  ? 'Wheelchair accessible'
                  : 'Limited wheelchair access'}
              </Badge>
            </div>
            <p style={{ marginBottom: 0 }}>
              {selectedLocation.description || 'No description provided.'}
            </p>
            <div>
              <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-2)' }}>
                Features
              </h3>
              <ul style={{ margin: 0, paddingLeft: 'var(--space-5)' }}>
                <li>Ramp available: {selectedLocation.accessibility?.hasRamp ? 'Yes' : 'No'}</li>
                <li>Lift available: {selectedLocation.accessibility?.hasLift ? 'Yes' : 'No'}</li>
                <li>Stairs present: {selectedLocation.accessibility?.hasStairs ? 'Yes' : 'No'}</li>
              </ul>
            </div>
            {selectedLocation.accessibility?.notes && (
              <p style={{ marginBottom: 0, color: 'var(--color-text-muted)' }}>
                {selectedLocation.accessibility.notes}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
