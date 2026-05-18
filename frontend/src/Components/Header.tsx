import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthResponse } from '../types/index';
import './Header.css';

interface HeaderProps {
  user: AuthResponse | null;
  onLogout: () => void;
}

export const Header = ({ user, onLogout }: HeaderProps) => {
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const canUpload = user?.role === 'ROLE_MODERATOR' || user?.role === 'ROLE_ADMIN' || (user?.role === 'ROLE_REACTOR' && user?.verified);
  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MODERATOR';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) navigate(`/search?q=${encodeURIComponent(search.trim())}`);
  };

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          <span className="logo-icon">⚛</span>
          <span className="logo-text">ReactorHub</span>
        </Link>

        <form className="header-search" onSubmit={handleSearch}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search videos, creators..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </form>

        <nav className="header-nav">
          <Link to="/trending" className="nav-link">Trending</Link>
          {user ? (
            <>
              {canUpload && (
                <Link to="/upload" className="btn btn-primary upload-btn">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  Upload
                </Link>
              )}
              <div className="user-menu" ref={menuRef}>
                <button className="avatar-btn" onClick={() => setMenuOpen(o => !o)}>
                  {user.username.charAt(0).toUpperCase()}
                </button>
                {menuOpen && (
                  <div className="dropdown">
                    <div className="dropdown-header">
                      <span className="dropdown-username">{user.username}</span>
                      <span className="tag" style={{ fontSize: '11px' }}>
                        {user.role === 'ROLE_ADMIN' ? '⚡ Admin'
                          : user.role === 'ROLE_MODERATOR' ? '📹 Moderator'
                          : user.role === 'ROLE_REACTOR' ? (user.verified ? '🔥 Reactor' : '⌛ Reactor pending')
                          : '✓ User'}
                      </span>
                    </div>
                    <div className="dropdown-divider"/>
                    <Link to={`/profile/${user.userId}`} className="dropdown-item" onClick={() => setMenuOpen(false)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      My Channel
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item admin-item" onClick={() => setMenuOpen(false)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                        Dashboard
                      </Link>
                    )}
                    <div className="dropdown-divider"/>
                    
                    <button className="dropdown-item logout-item" onClick={handleLogout}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn btn-ghost">Sign in</Link>
              <Link to="/register" className="btn btn-primary">Join free</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};