import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();

  return (
    <header className="navbar-custom">
      {/* Left Side: Brand Logo and Title */}
      <div className="navbar-brand">
        <span style={{ fontSize: 28 }}>🛡️</span>
        <span className="navbar-brand-text">
          FraudShield AI
        </span>
      </div>

      {/* Right Side: Theme toggle, profile badge, logout */}
      <div className="navbar-actions">
        {/* Light/Dark mode switcher */}
        <button 
          className="icon-btn" 
          onClick={toggleTheme} 
          title={`Switch to ${mode === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {mode === 'dark' ? (
            <span style={{ fontSize: 20 }}>☀️</span>
          ) : (
            <span style={{ fontSize: 20 }}>🌙</span>
          )}
        </button>

        {/* User info */}
        {user && (
          <div className="nav-user-info">
            <div className="nav-user-details" style={{ display: 'block' }}>
              <div className="nav-user-name">
                {user.name}
              </div>
              <div className="nav-user-email">
                {user.email}
              </div>
            </div>

            <div className="avatar-circle">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          </div>
        )}

        {/* Logout button */}
        <button 
          className="icon-btn icon-btn-danger" 
          onClick={logout} 
          title="Log Out"
          style={{ marginLeft: '4px' }}
        >
          <span style={{ fontSize: 20 }}>🚪</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
