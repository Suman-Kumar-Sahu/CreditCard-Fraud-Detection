import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { text: 'Dashboard', icon: <span style={{ fontSize: 20 }}>📊</span>, path: '/' },
    { text: 'Fraud Predictor', icon: <span style={{ fontSize: 20 }}>➕</span>, path: '/predict' },
    { text: 'Prediction History', icon: <span style={{ fontSize: 20 }}>📜</span>, path: '/history' },
  ];

  return (
    <aside className="sidebar-custom">
      <div>
        {/* Operations navigation section */}
        <div className="sidebar-menu-title">
          Operations
        </div>
        <ul className="sidebar-menu-list">
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <li key={item.text} className="sidebar-menu-item">
                <Link
                  to={item.path}
                  className={`sidebar-menu-link ${active ? 'active' : ''}`}
                >
                  <span style={{ display: 'inline-flex', marginRight: '4px' }}>
                    {item.icon}
                  </span>
                  <span>{item.text}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Security note footer */}
      <div className="sidebar-footer">
        <div className="sidebar-note">
          <span style={{ fontSize: 18 }}>🛡️</span>
          <span style={{ fontSize: '11px', lineHeight: 1.2 }}>
            Encryption Active: 256-bit SSL
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
