import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Badge, Button } from '../ui';
import './AppShell.css';

export function AppShell() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isDashboard = location.pathname === '/';

  const navItems = [
    { to: '/', label: 'Campus Map', shortLabel: 'Map', end: true },
    { to: '/routes', label: 'Routes', shortLabel: 'Routes' },
    { to: '/report', label: 'Report', shortLabel: 'Report' },
    { to: '/obstacles', label: 'Obstacles', shortLabel: 'Obstacles' },
    { to: '/profile', label: 'Profile', shortLabel: 'Profile' },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', shortLabel: 'Admin' }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`app-shell ${isDashboard ? 'app-shell--dashboard' : ''}`}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/" className="topbar__brand" aria-label="The Open Path home">
            <img
              src="/logo.png"
              alt=""
              className="topbar__logo"
              aria-hidden="true"
            />
            <span className="topbar__brand-copy">
              <span>The Open Path</span>
              {isDashboard && (
                <small className="topbar__tagline">Accessible Campus Navigation</small>
              )}
            </span>
          </Link>

          {!isDashboard && (
            <nav className="topbar__nav" aria-label="Primary navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `topbar__link ${isActive ? 'topbar__link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="topbar__actions">
            {isAuthenticated ? (
              <>
                <div className="topbar__user">
                  {isDashboard && <span className="topbar__online-dot" aria-label="Online" />}
                  <span className="topbar__user-name">{user?.name || 'Member'}</span>
                  {isAdmin && <Badge variant="primary">Admin</Badge>}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleLogout}
                  aria-label="Log out"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="topbar__link">
                  Login
                </Link>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/register')}
                >
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className={`app-main ${isDashboard ? 'app-main--dashboard' : ''}`}
        tabIndex={-1}
      >
        <Outlet />
      </main>

      <nav className="bottombar" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `bottombar__link ${isActive ? 'bottombar__link--active' : ''}`
            }
          >
            {item.shortLabel}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
