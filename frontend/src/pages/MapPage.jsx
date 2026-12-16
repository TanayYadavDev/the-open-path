import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import { Badge, Button, Card, Input, Modal } from '../components/ui';
import './Dashboard.css';

const CAMPUS_CENTER = [25.492, 81.866];
const LOCATION_CATEGORIES = [
  { value: 'all', label: 'All Locations' },
  { value: 'academic', label: 'Academic' },
  { value: 'hostel', label: 'Hostels' },
  { value: 'food', label: 'Food' },
  { value: 'medical', label: 'Medical' },
  { value: 'sports', label: 'Sports' },
  { value: 'administration', label: 'Administration' },
  { value: 'other', label: 'Other' },
];
const OBSTACLE_CATEGORIES = [
  { value: 'blocked_path', label: 'Blocked Path' },
  { value: 'broken_ramp', label: 'Broken Ramp' },
  { value: 'broken_lift', label: 'Broken Lift' },
  { value: 'construction', label: 'Construction' },
  { value: 'other', label: 'Other' },
];

const createPinIcon = (className, label = '', iconAnchor = [22, 22]) =>
  L.divIcon({
    className: 'dashboard-map-icon',
    html: `<span class="${className}" aria-label="${label}"></span>`,
    iconSize: [44, 44],
    iconAnchor,
  });

const locationIcon = createPinIcon('dashboard-map-pin', 'Campus location', [22, 40]);
const reportPickIcon = createPinIcon(
  'dashboard-map-report-pin',
  'Selected report location',
  [22, 40]
);
const obstacleIcon = createPinIcon('dashboard-map-obstacle', 'Reported obstacle');
const startIcon = createPinIcon('dashboard-map-route-start', 'Route start');
const destinationIcon = createPinIcon('dashboard-map-route-destination', 'Route destination');

const getId = (value) => String(value?._id || value?.id || value || '');
const getVoteCount = (votes) => (Array.isArray(votes) ? votes.length : 0);
const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const formatCategory = (category) =>
  String(category || 'other')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const renderHighlightedName = (name, query) => {
  const matchIndex = name.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());
  if (matchIndex < 0) return name;

  return (
    <>
      {name.slice(0, matchIndex)}
      <mark className="dashboard-search-match">
        {name.slice(matchIndex, matchIndex + query.length)}
      </mark>
      {name.slice(matchIndex + query.length)}
    </>
  );
};

const formatDate = (date) => {
  if (!date) return 'Date unavailable';
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
};

function MapController({ onMapClick, mapFocused, setMapFocused, route, selectedLocation }) {
  const map = useMap();

  useEffect(() => {
    if (mapFocused) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();
  }, [map, mapFocused]);

  useEffect(() => {
    const container = map.getContainer();
    const handleFocus = () => setMapFocused(true);
    container.addEventListener('focusin', handleFocus);
    return () => container.removeEventListener('focusin', handleFocus);
  }, [map, setMapFocused]);

  useEffect(() => {
    if (route?.geometry?.coordinates?.length) {
      const bounds = L.latLngBounds(
        route.geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude])
      );
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 17 });
    }
  }, [map, route]);

  useEffect(() => {
    if (selectedLocation?.coordinates) {
      map.flyTo(
        [selectedLocation.coordinates.latitude, selectedLocation.coordinates.longitude],
        Math.max(map.getZoom(), 16),
        { duration: 0.5 }
      );
    }
  }, [map, selectedLocation]);

  useMapEvents({
    click(event) {
      setMapFocused(true);
      if (onMapClick) onMapClick(event.latlng);
    },
  });

  return null;
}

function AccessRow({ label, value }) {
  return (
    <div className="dashboard-access-row">
      <span>{label}</span>
      <strong>{value ? 'Yes' : 'No'}</strong>
    </div>
  );
}

function StatCard({ icon, label, value, loading }) {
  return (
    <div className="dashboard-stat">
      <span className="dashboard-stat__icon" aria-hidden="true">{icon}</span>
      <div className="dashboard-stat__content">
        {loading ? (
          <span className="dashboard-skeleton dashboard-skeleton--number" aria-label="Loading count" />
        ) : (
          <strong>{value}</strong>
        )}
        <span>{label}</span>
      </div>
    </div>
  );
}

function ObstacleCard({ obstacle, userId, onVote, votingId, actionError }) {
  const confirmedBy = Array.isArray(obstacle.confirmedBy) ? obstacle.confirmedBy : [];
  const disputedBy = Array.isArray(obstacle.disputedBy) ? obstacle.disputedBy : [];
  const myConfirmation = userId && confirmedBy.some((user) => getId(user) === userId);
  const myDispute = userId && disputedBy.some((user) => getId(user) === userId);
  const reporter =
    obstacle.reportedBy?.name ||
    (typeof obstacle.reportedBy === 'string' ? 'Campus member' : 'Campus member');

  return (
    <article className="dashboard-obstacle">
      <div className="dashboard-obstacle__heading">
        <h3>{obstacle.title}</h3>
        <div className="dashboard-obstacle__badges">
          <Badge variant="neutral">{formatCategory(obstacle.category)}</Badge>
          <Badge variant={obstacle.status === 'resolved' ? 'resolved' : 'pending'}>
            {obstacle.status === 'resolved' ? 'Resolved' : 'Pending'}
          </Badge>
        </div>
      </div>
      {obstacle.imageUrl && (
        <img
          className="dashboard-obstacle__photo"
          src={obstacle.imageUrl}
          alt={`Photo for ${obstacle.title}`}
          loading="lazy"
        />
      )}
      <p className="dashboard-obstacle__description">
        {obstacle.description || 'No additional description provided.'}
      </p>
      <div className="dashboard-obstacle__meta">
        <span>Reported by {reporter}</span>
        <time dateTime={obstacle.createdAt || undefined}>{formatDate(obstacle.createdAt)}</time>
      </div>
      <div className="dashboard-obstacle__votes">
        <Button
          variant={myConfirmation ? 'primary' : 'secondary'}
          size="sm"
          disabled={!userId || votingId === getId(obstacle)}
          loading={votingId === getId(obstacle)}
          onClick={() => onVote(obstacle, 'confirm')}
          aria-label={`Confirm ${obstacle.title}, ${getVoteCount(confirmedBy)} confirmations`}
          aria-pressed={Boolean(myConfirmation)}
        >
          Confirm · {getVoteCount(confirmedBy)}
        </Button>
        <Button
          variant={myDispute ? 'danger' : 'secondary'}
          size="sm"
          disabled={!userId || votingId === getId(obstacle)}
          loading={votingId === getId(obstacle)}
          onClick={() => onVote(obstacle, 'dispute')}
          aria-label={`Dispute ${obstacle.title}, ${getVoteCount(disputedBy)} disputes`}
          aria-pressed={Boolean(myDispute)}
        >
          Dispute · {getVoteCount(disputedBy)}
        </Button>
      </div>
      {!userId && <p className="dashboard-inline-note">Log in to confirm or dispute reports.</p>}
      {actionError && <p className="dashboard-inline-error" role="alert">{actionError}</p>}
    </article>
  );
}

export function MapPage() {
  const { user, isAuthenticated } = useAuth();
  const userId = getId(user);
  const [locations, setLocations] = useState([]);
  const [obstacles, setObstacles] = useState([]);
  const [locationLoading, setLocationLoading] = useState(true);
  const [obstacleLoading, setObstacleLoading] = useState(true);
  const [locationError, setLocationError] = useState('');
  const [obstacleError, setObstacleError] = useState('');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlightedResult, setHighlightedResult] = useState(-1);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [obstaclesOpen, setObstaclesOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportNotice, setReportNotice] = useState('');
  const [mapFocused, setMapFocused] = useState(false);
  const [pickOnMap, setPickOnMap] = useState(false);
  const [pickedReportLocation, setPickedReportLocation] = useState(null);
  const [reportForm, setReportForm] = useState({
    title: '',
    description: '',
    category: 'blocked_path',
    latitude: String(CAMPUS_CENTER[0]),
    longitude: String(CAMPUS_CENTER[1]),
    image: null,
  });
  const [votingId, setVotingId] = useState('');
  const [actionErrors, setActionErrors] = useState({});
  const [routeStart, setRouteStart] = useState('');
  const [routeDestination, setRouteDestination] = useState('');
  const [routeType, setRouteType] = useState('foot');
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [routeInfo, setRouteInfo] = useState(null);
  const searchWrapRef = useRef(null);
  const obstaclesButtonRef = useRef(null);
  const reportButtonRef = useRef(null);
  const closeObstaclesDialog = useCallback(() => setObstaclesOpen(false), []);
  const closeReportDialog = useCallback(() => setReportOpen(false), []);

  useEffect(() => {
    if (!reportNotice) return undefined;
    const timeout = window.setTimeout(() => setReportNotice(''), 5000);
    return () => window.clearTimeout(timeout);
  }, [reportNotice]);

  useEffect(() => {
    if (!pickOnMap) return undefined;
    const handlePickEscape = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPickOnMap(false);
        setReportOpen(true);
      }
    };
    window.addEventListener('keydown', handlePickEscape);
    return () => window.removeEventListener('keydown', handlePickEscape);
  }, [pickOnMap]);

  useEffect(() => {
    if (!searchOpen) return undefined;

    const handleOutsidePointerDown = (event) => {
      if (!searchWrapRef.current?.contains(event.target)) setSearchOpen(false);
    };
    const handleSearchEscape = (event) => {
      if (event.key === 'Escape') setSearchOpen(false);
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    window.addEventListener('keydown', handleSearchEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
      window.removeEventListener('keydown', handleSearchEscape);
    };
  }, [searchOpen]);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/locations')
      .then(({ data }) => {
        if (active) setLocations(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (active) setLocationError(getErrorMessage(error, 'Unable to load campus locations.'));
      })
      .finally(() => {
        if (active) setLocationLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/obstacles')
      .then(({ data }) => {
        if (active) setObstacles(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (active) setObstacleError(getErrorMessage(error, 'Unable to load obstacle reports.'));
      })
      .finally(() => {
        if (active) setObstacleLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleLocations = useMemo(() => {
    return locations.filter((location) => category === 'all' || location.category === category);
  }, [category, locations]);

  const searchResults = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return [];

    return locations
      .filter((location) => category === 'all' || location.category === category)
      .filter(
        (location) =>
          location.name?.toLocaleLowerCase().includes(query) ||
          formatCategory(location.category).toLocaleLowerCase().includes(query)
      )
      .sort((first, second) => {
        const firstStartsWith = first.name?.toLocaleLowerCase().startsWith(query) ? 1 : 0;
        const secondStartsWith = second.name?.toLocaleLowerCase().startsWith(query) ? 1 : 0;
        return secondStartsWith - firstStartsWith;
      });
  }, [category, locations, search]);

  const activeCategoryLabel =
    LOCATION_CATEGORIES.find((item) => item.value === category)?.label || 'All Locations';

  useEffect(() => {
    setHighlightedResult(-1);
  }, [category, search]);

  const selectSearchResult = (location) => {
    setSelectedLocation(location);
    setSearchOpen(false);
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Escape' && searchOpen) {
      event.preventDefault();
      setSearchOpen(false);
    } else if (event.key === 'ArrowDown' && search.trim()) {
      event.preventDefault();
      setSearchOpen(true);
      if (searchResults.length) {
        setHighlightedResult((current) => (current + 1) % searchResults.length);
      }
    } else if (event.key === 'ArrowUp' && search.trim()) {
      event.preventDefault();
      setSearchOpen(true);
      if (searchResults.length) {
        setHighlightedResult(
          (current) => (current <= 0 ? searchResults.length - 1 : current - 1)
        );
      }
    } else if (event.key === 'Enter' && searchOpen && searchResults.length) {
      event.preventDefault();
      selectSearchResult(
        highlightedResult >= 0 ? searchResults[highlightedResult] : searchResults[0]
      );
    }
  };

  const filteredObstacles = useMemo(
    () =>
      statusFilter === 'all'
        ? obstacles
        : obstacles.filter((obstacle) => obstacle.status === statusFilter),
    [obstacles, statusFilter]
  );

  const pendingCount = obstacles.filter((obstacle) => obstacle.status === 'pending').length;
  const resolvedCount = obstacles.filter((obstacle) => obstacle.status === 'resolved').length;

  const retryLocations = async () => {
    setLocationLoading(true);
    setLocationError('');
    try {
      const { data } = await apiClient.get('/locations');
      setLocations(Array.isArray(data) ? data : []);
    } catch (error) {
      setLocationError(getErrorMessage(error, 'Unable to load campus locations.'));
    } finally {
      setLocationLoading(false);
    }
  };

  const updateReportField = (event) => {
    const { name, value, files } = event.target;
    if (name === 'latitude' || name === 'longitude') {
      const currentCoordinates = {
        latitude: name === 'latitude' ? value : reportForm.latitude,
        longitude: name === 'longitude' ? value : reportForm.longitude,
      };
      const latitude = Number(currentCoordinates.latitude);
      const longitude = Number(currentCoordinates.longitude);
      setPickedReportLocation(
        Number.isFinite(latitude) &&
          Number.isFinite(longitude) &&
          latitude >= -90 &&
          latitude <= 90 &&
          longitude >= -180 &&
          longitude <= 180
          ? { latitude, longitude }
          : null
      );
    }
    setReportForm((current) => ({
      ...current,
      [name]: name === 'image' ? files?.[0] || null : value,
    }));
  };

  const handleMapPick = useCallback((latlng) => {
    setPickedReportLocation({ latitude: latlng.lat, longitude: latlng.lng });
    setReportForm((current) => ({
      ...current,
      latitude: latlng.lat.toFixed(6),
      longitude: latlng.lng.toFixed(6),
    }));
    setPickOnMap(false);
    setReportOpen(true);
  }, []);

  const handleReportSubmit = async (event) => {
    event.preventDefault();
    setReportError('');
    setReportNotice('');
    if (!isAuthenticated) {
      setReportError('Log in to submit an obstacle report.');
      return;
    }
    const latitude = Number(reportForm.latitude);
    const longitude = Number(reportForm.longitude);
    if (
      !reportForm.title.trim() ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setReportError('Enter a title and valid latitude and longitude coordinates.');
      return;
    }

    const payload = new FormData();
    payload.append('title', reportForm.title.trim());
    payload.append('description', reportForm.description.trim());
    payload.append('category', reportForm.category);
    payload.append('latitude', String(latitude));
    payload.append('longitude', String(longitude));
    if (reportForm.image) payload.append('image', reportForm.image);

    setReportSubmitting(true);
    try {
      const { data } = await apiClient.post('/obstacles', payload);
      setObstacles((current) => [data, ...current]);
      setStatusFilter('all');
      setReportNotice('Obstacle report submitted successfully.');
      setReportForm({
        title: '',
        description: '',
        category: 'blocked_path',
        latitude: String(latitude),
        longitude: String(longitude),
        image: null,
      });
      setPickedReportLocation(null);
      setPickOnMap(false);
      setReportOpen(false);
      const photoInput = document.getElementById('dashboard-report-photo');
      if (photoInput) photoInput.value = '';
    } catch (error) {
      setReportError(getErrorMessage(error, 'Unable to submit the obstacle report.'));
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleVote = async (obstacle, vote) => {
    setActionErrors((current) => ({ ...current, [getId(obstacle)]: '' }));
    setVotingId(getId(obstacle));
    try {
      const { data } = await apiClient.post(`/obstacles/${getId(obstacle)}/${vote}`);
      setObstacles((current) =>
        current.map((item) => (getId(item) === getId(data) ? data : item))
      );
    } catch (error) {
      setActionErrors((current) => ({
        ...current,
        [getId(obstacle)]: getErrorMessage(error, 'Unable to update your vote.'),
      }));
    } finally {
      setVotingId('');
    }
  };

  const findRoute = async (event) => {
    event.preventDefault();
    setRouteError('');
    setRouteInfo(null);
    const start = locations.find((location) => getId(location) === routeStart);
    const destination = locations.find((location) => getId(location) === routeDestination);
    if (!start || !destination) {
      setRouteError('Choose both a starting point and a destination.');
      return;
    }
    if (routeStart === routeDestination) {
      setRouteError('Choose two different locations to plan a route.');
      return;
    }
    if (
      accessibleOnly &&
      (!start.accessibility?.wheelchairAccessible ||
        !destination.accessibility?.wheelchairAccessible)
    ) {
      const blockedEndpoints = [
        !start.accessibility?.wheelchairAccessible ? start.name : null,
        !destination.accessibility?.wheelchairAccessible ? destination.name : null,
      ].filter(Boolean);
      setRouteError(`No verified accessible route found: wheelchair access is not verified at ${blockedEndpoints.join(' and ')}.`);
      return;
    }

    setRouteLoading(true);
    try {
      const coordinates = `${start.coordinates.longitude},${start.coordinates.latitude};${destination.coordinates.longitude},${destination.coordinates.latitude}`;
      const baseUrl =
        routeType === 'foot'
          ? 'https://routing.openstreetmap.de/routed-foot/route/v1/driving'
          : 'https://router.project-osrm.org/route/v1/driving';
      const response = await fetch(
        `${baseUrl}/${coordinates}?overview=full&geometries=geojson&steps=false`
      );
      if (!response.ok) throw new Error(`Routing service returned HTTP ${response.status}.`);
      const result = await response.json();
      if (result.code !== 'Ok' || !result.routes?.[0]) {
        throw new Error(result.message || 'The routing service could not find a route.');
      }

      const route = result.routes[0];
      const blockingObstacle = accessibleOnly
        ? obstacles.find(
            (obstacle) =>
              obstacle.status === 'pending' &&
              distanceToRouteMeters(obstacle.coordinates, route.geometry.coordinates) <= 60
          )
        : null;
      if (blockingObstacle) {
        setRouteError(
          `No verified accessible route found: unresolved obstacle "${blockingObstacle.title}" is near the route.`
        );
        return;
      }

      setRouteInfo({
        geometry: route.geometry,
        distance: route.distance,
        duration: route.duration,
        type: routeType,
      });
    } catch (error) {
      setRouteError(getErrorMessage(error, 'Unable to calculate a route right now.'));
    } finally {
      setRouteLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <aside
        className="dashboard-sidebar"
        aria-label="Campus locations and filters"
        data-active-category={activeCategoryLabel}
      >
        <div className="dashboard-sidebar__content">
          <div className="dashboard-sidebar__fixed">
            <div className="dashboard-sidebar__intro">
              <p className="dashboard-eyebrow">MNNIT ALLAHABAD</p>
              <h1>Explore Campus</h1>
              <p>Find places and discover your campus.</p>
            </div>

            <label className="dashboard-search-label" htmlFor="location-search">
              Search campus locations...
            </label>
            <div className="dashboard-search-wrap" ref={searchWrapRef}>
              <div className="dashboard-search">
                <span aria-hidden="true">⌕</span>
                <input
                  id="location-search"
                  type="search"
                  placeholder="Search locations..."
                  value={search}
                  onChange={(event) => {
                    const nextSearch = event.target.value;
                    setSearch(nextSearch);
                    setSearchOpen(Boolean(nextSearch.trim()));
                    setHighlightedResult(-1);
                  }}
                  onFocus={() => {
                    if (search.trim()) setSearchOpen(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  aria-label="Search campus locations"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={searchOpen && Boolean(search.trim())}
                  aria-controls="location-search-results"
                  aria-activedescendant={
                    searchOpen && highlightedResult >= 0 && searchResults.length
                      ? `location-search-result-${highlightedResult}`
                      : undefined
                  }
                />
              </div>
              {searchOpen && search.trim() && (
                <div
                  className="dashboard-location-results"
                  id="location-search-results"
                  role="listbox"
                  aria-label="Matching campus locations"
                  aria-live="polite"
                >
                  {locationLoading ? (
                    <p className="dashboard-sidebar-message" role="status">
                      Loading locations…
                    </p>
                  ) : locationError ? (
                    <div className="dashboard-search-error">
                      <p className="dashboard-inline-error" role="alert">
                        {locationError}
                      </p>
                      <Button variant="secondary" size="sm" onClick={retryLocations}>
                        Retry locations
                      </Button>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <p className="dashboard-sidebar-message">
                      No locations match your search
                    </p>
                  ) : (
                    searchResults.map((location, index) => (
                      <button
                        type="button"
                        role="option"
                        aria-selected={highlightedResult === index}
                        id={`location-search-result-${index}`}
                        key={getId(location)}
                        className={`dashboard-location-result ${highlightedResult === index ? 'is-highlighted' : ''}`}
                        onMouseEnter={() => setHighlightedResult(index)}
                        onClick={() => selectSearchResult(location)}
                        aria-label={`Show ${location.name} location details`}
                      >
                        <span>
                          {renderHighlightedName(location.name || '', search.trim())}
                        </span>
                        <small>{formatCategory(location.category)}</small>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="dashboard-sidebar__scroll">
            <div className="dashboard-category-section">
              <h2 className="dashboard-section-label">LOCATION CATEGORIES</h2>
              <div className="dashboard-category-list" aria-label="Filter locations by category">
                {LOCATION_CATEGORIES.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`dashboard-category-button ${category === item.value ? 'is-active' : ''}`}
                    onClick={() => setCategory(item.value)}
                    aria-pressed={category === item.value}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {selectedLocation && (
              <section
                className="dashboard-location-details"
                aria-labelledby="location-detail-heading"
              >
                <div className="dashboard-detail-heading">
                  <p className="dashboard-section-label">LOCATION DETAILS</p>
                  <button
                    type="button"
                    className="dashboard-icon-button"
                    onClick={() => setSelectedLocation(null)}
                    aria-label="Close location details"
                  >
                    ×
                  </button>
                </div>
                <h2 id="location-detail-heading">{selectedLocation.name}</h2>
                <Badge variant="primary">{formatCategory(selectedLocation.category)}</Badge>
                <p className="dashboard-location-details__description">
                  {selectedLocation.description || 'No description provided.'}
                </p>
                <h3>Accessibility Information</h3>
                <div className="dashboard-access-list">
                  <AccessRow
                    label="Wheelchair Accessible"
                    value={selectedLocation.accessibility?.wheelchairAccessible}
                  />
                  <AccessRow label="Ramp Available" value={selectedLocation.accessibility?.hasRamp} />
                  <AccessRow label="Lift Available" value={selectedLocation.accessibility?.hasLift} />
                  <AccessRow
                    label="Stairs Present"
                    value={selectedLocation.accessibility?.hasStairs}
                  />
                </div>
                <div className="dashboard-notes">
                  <strong>Notes</strong>
                  <p>
                    {selectedLocation.accessibility?.notes || 'No accessibility notes provided.'}
                  </p>
                </div>
              </section>
            )}
            {!selectedLocation && (
              <p className="dashboard-sidebar-hint">
                Search above or pick a category to explore locations.
              </p>
            )}

            <aside className="dashboard-accessibility-promo">
              <span aria-hidden="true">✦</span>
              <div>
                <h2>Accessibility First</h2>
                <p>
                  Our goal is to make campus navigation easier and more accessible for everyone.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-page-heading">
          <div>
            <h2>Campus Map</h2>
            <p>Explore locations around MNNIT Allahabad</p>
          </div>
          <div className="dashboard-obstacle-actions" aria-label="Obstacle actions">
            <button
              ref={obstaclesButtonRef}
              type="button"
              className="dashboard-obstacle-actions__list"
              onClick={() => setObstaclesOpen(true)}
              aria-label="View obstacle reports"
            >
              Obstacles
            </button>
            <button
              ref={reportButtonRef}
              type="button"
              className="dashboard-obstacle-actions__report"
              onClick={() => {
                setReportError('');
                setReportOpen(true);
              }}
              aria-label="Report an obstacle"
            >
              +
            </button>
          </div>
        </header>
        {reportNotice && (
          <p className="dashboard-report-success" role="status">
            {reportNotice}
          </p>
        )}

        <section className="dashboard-stats" aria-label="Campus and obstacle statistics">
          <StatCard icon="⌖" label="Campus Locations" value={locations.length} loading={locationLoading} />
          <StatCard icon="◷" label="Pending Reports" value={pendingCount} loading={obstacleLoading} />
          <StatCard icon="✓" label="Resolved Reports" value={resolvedCount} loading={obstacleLoading} />
          <StatCard icon="▤" label="Total Reports" value={obstacles.length} loading={obstacleLoading} />
        </section>
        {(locationError || obstacleError) && (
          <div className="dashboard-data-errors" role="alert">
            {locationError && <p>Locations: {locationError}</p>}
            {obstacleError && <p>Obstacle reports: {obstacleError}</p>}
          </div>
        )}

        <div className="dashboard-content-grid">
          <Card
            className={`dashboard-map-card ${pickOnMap ? 'is-picking' : ''}`}
            title="Campus Map"
            subtitle={
              pickOnMap
                ? 'Click anywhere on the map to set the report location.'
                : 'Select a marker to explore campus locations and reported obstacles.'
            }
            headerAction={<span className="dashboard-map-legend"><i /> Locations <i /> Obstacles</span>}
          >
            <div
              className="dashboard-map-frame"
              aria-label="Interactive map of MNNIT Allahabad"
              onClickCapture={() => setMapFocused(true)}
              tabIndex={0}
              role="application"
              aria-roledescription="interactive campus map"
            >
              <MapContainer
                center={CAMPUS_CENTER}
                zoom={16}
                scrollWheelZoom={mapFocused}
                style={{ height: '100%', width: '100%' }}
                zoomControl
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapController
                  onMapClick={pickOnMap ? handleMapPick : undefined}
                  mapFocused={mapFocused}
                  setMapFocused={setMapFocused}
                  route={routeInfo}
                  selectedLocation={selectedLocation}
                />
                {visibleLocations.map((location) => (
                  <Marker
                    key={getId(location)}
                    position={[location.coordinates.latitude, location.coordinates.longitude]}
                    icon={locationIcon}
                    eventHandlers={{
                      click: () => {
                        setSelectedLocation(location);
                        if (pickOnMap) {
                          handleMapPick({
                            lat: location.coordinates.latitude,
                            lng: location.coordinates.longitude,
                          });
                        }
                      },
                    }}
                    title={location.name}
                  />
                ))}
                {pickedReportLocation && (
                  <Marker
                    position={[
                      pickedReportLocation.latitude,
                      pickedReportLocation.longitude,
                    ]}
                    icon={reportPickIcon}
                    title="Selected report location"
                  />
                )}
                {obstacles.map((obstacle) => (
                  <Marker
                    key={`obstacle-${getId(obstacle)}`}
                    position={[obstacle.coordinates.latitude, obstacle.coordinates.longitude]}
                    icon={obstacleIcon}
                    eventHandlers={{
                      click: () => {
                        if (pickOnMap) {
                          handleMapPick({
                            lat: obstacle.coordinates.latitude,
                            lng: obstacle.coordinates.longitude,
                          });
                        }
                      },
                    }}
                    title={`${obstacle.title} (${obstacle.status})`}
                  />
                ))}
                {routeInfo?.geometry?.coordinates?.length > 1 && (
                  <>
                    <Polyline
                      positions={routeInfo.geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude])}
                      pathOptions={{ color: 'var(--color-success)', weight: 5, opacity: 0.85 }}
                    />
                    <Marker
                      position={[
                        routeInfo.geometry.coordinates[0][1],
                        routeInfo.geometry.coordinates[0][0],
                      ]}
                      icon={startIcon}
                      title="Route start"
                    />
                    <Marker
                      position={[
                        routeInfo.geometry.coordinates[
                          routeInfo.geometry.coordinates.length - 1
                        ][1],
                        routeInfo.geometry.coordinates[
                          routeInfo.geometry.coordinates.length - 1
                        ][0],
                      ]}
                      icon={destinationIcon}
                      title="Route destination"
                    />
                  </>
                )}
              </MapContainer>
            </div>
            <div className="dashboard-map-footer">
              <span>{locationLoading ? 'Loading locations…' : `${visibleLocations.length} locations shown`}</span>
              {routeInfo && (
                <span>{formatDistance(routeInfo.distance)} · {formatDuration(routeInfo.duration)}</span>
              )}
            </div>
          </Card>

          <Card
            className="dashboard-route-card"
            title="Plan Your Route"
            subtitle="Find your way across campus"
          >
            {locationLoading ? (
              <div className="dashboard-route-loading" role="status">Loading locations…</div>
            ) : locationError ? (
              <div className="dashboard-empty-state" role="alert">
                <strong>Locations unavailable</strong>
                <p>{locationError}</p>
                <Button variant="secondary" size="sm" onClick={retryLocations}>
                  Retry locations
                </Button>
              </div>
            ) : locations.length < 2 ? (
              <div className="dashboard-empty-state">
                <strong>Not enough locations yet</strong>
                <p>Add at least two campus locations to plan a route.</p>
              </div>
            ) : (
              <form className="dashboard-route-form" onSubmit={findRoute}>
                <Input
                  as="select"
                  label="Start"
                  value={routeStart}
                  onChange={(event) => setRouteStart(event.target.value)}
                  required
                >
                  <option value="">Choose a starting point</option>
                  {locations.map((location) => (
                    <option value={getId(location)} key={getId(location)}>{location.name}</option>
                  ))}
                </Input>
                <Input
                  as="select"
                  label="Destination"
                  value={routeDestination}
                  onChange={(event) => setRouteDestination(event.target.value)}
                  required
                >
                  <option value="">Choose a destination</option>
                  {locations.map((location) => (
                    <option value={getId(location)} key={getId(location)}>{location.name}</option>
                  ))}
                </Input>
                <Input
                  as="select"
                  label="Route type"
                  value={routeType}
                  onChange={(event) => setRouteType(event.target.value)}
                >
                  <option value="foot">Pedestrian Route</option>
                  <option value="driving">Driving Preview</option>
                </Input>
                <label className="dashboard-checkbox">
                  <input
                    type="checkbox"
                    checked={accessibleOnly}
                    onChange={(event) => setAccessibleOnly(event.target.checked)}
                  />
                  <span>Accessible-only route</span>
                </label>
                <Button type="submit" loading={routeLoading} fullWidth>
                  Find Route
                </Button>
                {routeError && <p className="dashboard-inline-error" role="alert">{routeError}</p>}
                {routeInfo && (
                  <div className="dashboard-route-result" role="status">
                    <strong>{routeInfo.type === 'foot' ? 'Pedestrian route' : 'Driving preview'}</strong>
                    <span>{formatDistance(routeInfo.distance)} · {formatDuration(routeInfo.duration)}</span>
                  </div>
                )}
              </form>
            )}
          </Card>
        </div>

        {pickOnMap && (
          <div className="dashboard-pick-hint" role="status">
            Click on the map to set the obstacle location — Esc to cancel
          </div>
        )}

        <Modal
          isOpen={obstaclesOpen}
          onClose={closeObstaclesDialog}
          title="Obstacle Reports"
          className="ui-modal--obstacles dashboard-obstacle-dialog"
          returnFocusRef={obstaclesButtonRef}
          originRef={obstaclesButtonRef}
          presentation="origin-panel"
        >
          <p className="dashboard-dialog-subtitle">Community updates from around campus</p>
          <div className="dashboard-status-filters" aria-label="Filter obstacle reports">
            {[
              { value: 'all', label: 'All', count: obstacles.length },
              { value: 'pending', label: 'Pending', count: pendingCount },
              { value: 'resolved', label: 'Resolved', count: resolvedCount },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                className={statusFilter === item.value ? 'is-active' : ''}
                onClick={() => setStatusFilter(item.value)}
                aria-pressed={statusFilter === item.value}
              >
                {item.label} <span>{obstacleLoading ? '…' : item.count}</span>
              </button>
            ))}
          </div>
          {obstacleLoading ? (
            <div className="dashboard-loading-list" aria-label="Loading obstacle reports">
              <span className="dashboard-skeleton" />
              <span className="dashboard-skeleton" />
            </div>
          ) : obstacleError ? (
            <div className="dashboard-empty-state" role="alert">
              <strong>Could not load obstacle reports</strong>
              <p>{obstacleError}</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setObstacleLoading(true);
                  setObstacleError('');
                  apiClient.get('/obstacles')
                    .then(({ data }) => setObstacles(Array.isArray(data) ? data : []))
                    .catch((error) => setObstacleError(getErrorMessage(error, 'Unable to load obstacle reports.')))
                    .finally(() => setObstacleLoading(false));
                }}
              >
                Try again
              </Button>
            </div>
          ) : filteredObstacles.length === 0 ? (
            <div className="dashboard-empty-state">
              <span aria-hidden="true">✓</span>
              <strong>No {statusFilter === 'all' ? '' : `${statusFilter} `}reports yet</strong>
              <p>Obstacle reports will appear here when the community shares them.</p>
            </div>
          ) : (
            <div className="dashboard-obstacle-list">
              {filteredObstacles.map((obstacle) => (
                <ObstacleCard
                  key={getId(obstacle)}
                  obstacle={obstacle}
                  userId={userId}
                  onVote={handleVote}
                  votingId={votingId}
                  actionError={actionErrors[getId(obstacle)]}
                />
              ))}
            </div>
          )}
        </Modal>

        <Modal
          isOpen={reportOpen}
          onClose={closeReportDialog}
          title="Report an Obstacle"
          className="ui-modal--report dashboard-report-dialog"
          returnFocusRef={reportButtonRef}
          originRef={reportButtonRef}
          presentation="origin-panel"
        >
          <p className="dashboard-dialog-subtitle">
            Help others navigate safely by sharing a campus barrier.
          </p>
          {reportError && <p className="dashboard-inline-error" role="alert">{reportError}</p>}
          <form className="dashboard-report-form" onSubmit={handleReportSubmit}>
            <Input
              label="Title"
              name="title"
              value={reportForm.title}
              onChange={updateReportField}
              placeholder="e.g. Construction blocks the west path"
              required
            />
            <Input
              as="textarea"
              label="Description"
              name="description"
              value={reportForm.description}
              onChange={updateReportField}
              placeholder="Add helpful details about the obstacle"
              rows={3}
            />
            <Input
              as="select"
              label="Category"
              name="category"
              value={reportForm.category}
              onChange={updateReportField}
            >
              {OBSTACLE_CATEGORIES.map((item) => (
                <option value={item.value} key={item.value}>{item.label}</option>
              ))}
            </Input>
            <div className="dashboard-coordinate-fields">
              <Input
                label="Latitude"
                name="latitude"
                type="number"
                step="any"
                value={reportForm.latitude}
                onChange={updateReportField}
                required
              />
              <Input
                label="Longitude"
                name="longitude"
                type="number"
                step="any"
                value={reportForm.longitude}
                onChange={updateReportField}
                required
              />
            </div>
            <div className="dashboard-pick-row">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setReportOpen(false);
                  setPickOnMap(true);
                  setMapFocused(true);
                }}
              >
                Pick on map
              </Button>
              <span>Coordinates remain editable above.</span>
            </div>
            <Input
              id="dashboard-report-photo"
              label="Photo (optional)"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={updateReportField}
            />
            <Button type="submit" loading={reportSubmitting}>
              Submit Report
            </Button>
            {!isAuthenticated && <p className="dashboard-inline-note">Log in to submit a report.</p>}
          </form>
        </Modal>
      </div>
    </div>
  );
}

function distanceToRouteMeters(coordinates, routeCoordinates) {
  if (!coordinates || routeCoordinates.length === 0) return Infinity;
  const latitude = Number(coordinates.latitude);
  const longitude = Number(coordinates.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return Infinity;
  const metersPerDegree = 111320;
  let minimum = Infinity;

  for (let index = 0; index < routeCoordinates.length - 1; index += 1) {
    const [startLng, startLat] = routeCoordinates[index];
    const [endLng, endLat] = routeCoordinates[index + 1];
    const cosine = Math.cos((latitude * Math.PI) / 180);
    const pointX = (longitude - startLng) * metersPerDegree * cosine;
    const pointY = (latitude - startLat) * metersPerDegree;
    const endX = (endLng - startLng) * metersPerDegree * cosine;
    const endY = (endLat - startLat) * metersPerDegree;
    const lengthSquared = endX * endX + endY * endY;
    const projection =
      lengthSquared === 0
        ? 0
        : Math.max(0, Math.min(1, (pointX * endX + pointY * endY) / lengthSquared));
    const deltaX = pointX - projection * endX;
    const deltaY = pointY - projection * endY;
    minimum = Math.min(minimum, Math.sqrt(deltaX * deltaX + deltaY * deltaY));
  }
  return minimum;
}

function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

function formatDuration(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  return minutes >= 60
    ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min`
    : `${minutes} min`;
}
