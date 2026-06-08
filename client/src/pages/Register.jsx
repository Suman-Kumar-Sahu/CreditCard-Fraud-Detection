import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    const res = await register(name, email, password);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.error);
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'var(--bg-primary)'
      }}
    >
      <div
        className="card-custom glass-panel"
        style={{
          maxWidth: '440px',
          width: '100%',
          boxShadow: '0 8px 32px 0 rgba(99, 102, 241, 0.12)',
          textAlign: 'center'
        }}
      >
        {/* Brand Logo */}
        <div 
          style={{ 
            display: 'inline-flex', 
            padding: '12px', 
            borderRadius: '14px', 
            backgroundColor: 'rgba(99, 102, 241, 0.08)', 
            marginBottom: '16px' 
          }}
        >
          <span style={{ fontSize: '40px' }}>🛡️</span>
        </div>
        
        <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>
          Create Account
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Join the FraudShield AI security network
        </p>

        {error && (
          <div className="alert-custom alert-custom-error">
            <span>⚠️</span>
            <div style={{ textAlign: 'left' }}>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Jane Doe"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>
            
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Min 6 characters"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              style={{ marginTop: '8px', padding: '12px 20px' }}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ marginRight: '8px' }}></div>
                  Signing Up...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </div>
        </form>

        <p style={{ marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          {"Already have an account? "}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
