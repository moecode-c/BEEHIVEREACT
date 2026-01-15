import { NavLink } from 'react-router-dom';
import { Home, Shield, Globe, Users, LogIn, Database } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <NavLink to="/" className="brand-text">
          BEE<span style={{ color: 'var(--neon-green)' }}>HIVE</span>
        </NavLink>
      </div>

      <div className="navbar-links">
        <NavLink
          to="/"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          <Home size={16} /> HOME
        </NavLink>
        <NavLink
          to="/services"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          <Shield size={16} /> SERVICES
        </NavLink>
        <NavLink
          to="/threat-map"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          <Globe size={16} /> THREAT MAP
        </NavLink>
        <NavLink
          to="/team"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          <Users size={16} /> TEAM
        </NavLink>
        <NavLink
          to="/security"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          style={{ color: 'var(--neon-red)' }}
        >
          <Database size={16} /> LIVE INTEL
        </NavLink>
      </div>

      <div className="navbar-actions">
        <button className="cyber-btn" style={{ fontSize: '0.8rem', padding: '0.5em 1em', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LogIn size={14} />
          CLIENT LOGIN
        </button>
      </div>
    </nav>
  );
}
