import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'OWNER') return '/owner';
    return '/dashboard';
  };

  return (
    <header className={`navbar ${menuOpen ? 'open' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          <span className="brand-wordmark">RentEase</span>
          <span className="brand-tag">Equipment</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/marketplace" className="nav-link" onClick={() => setMenuOpen(false)}>
            Marketplace
          </NavLink>
          {user && (
            <NavLink
              to={getDashboardPath()}
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </NavLink>
          )}
          {user?.role === 'OWNER' && (
            <NavLink to="/owner/equipment/new" className="nav-link" onClick={() => setMenuOpen(false)}>
              List Equipment
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <div className="nav-user-pill">
                <span>{user.fullName}</span>
                <span className="role-tag">{user.role}</span>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
