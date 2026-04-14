import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true, state: { clearForm: true, ts: Date.now() } });
  };

  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

  return (
    <header className="topbar" id="main-navbar">
      <div className="topbar-inner">
        <Link to="/notes" className="topbar-brand">
          <span className="brand-icon">M</span>
          <span className="brand-name">Markdown Notes</span>
        </Link>

        <nav className="nav-links">
          <div className="nav-user-info">
            <div className="nav-avatar">{initials}</div>
            <span>{user.name}</span>
          </div>

          <button className="btn btn-secondary" onClick={toggleTheme} type="button" id="btn-theme-toggle">
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>

          <button className="btn btn-danger" onClick={handleLogout} id="btn-logout">
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
