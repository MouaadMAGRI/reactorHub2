import { NavLink } from 'react-router-dom';
import { AuthResponse } from '../types/index';
import './Navigation.css';

interface NavigationProps {
  user?: AuthResponse | null;
}

export const Navigation = ({ user }: NavigationProps) => {
  const canUpload = user?.role === 'ROLE_MODERATOR' || user?.role === 'ROLE_ADMIN' || (user?.role === 'ROLE_REACTOR' && user?.verified);

  return (
    <nav className="sidebar-nav">
      <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        Home
      </NavLink>
      <NavLink to="/trending" className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
        </svg>
        Trending
      </NavLink>
      <NavLink to="/subscriptions" className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        Subscriptions
      </NavLink>
      {canUpload && (
        <>
          <div className="nav-divider" />
          <NavLink to="/upload" className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Upload
          </NavLink>
        </>
      )}
    </nav>
  );
};