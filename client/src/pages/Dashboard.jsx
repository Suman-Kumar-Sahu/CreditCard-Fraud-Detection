import React, { useState, useEffect } from 'react';
import api from '../services/api';
import KPICard from '../components/KPICard';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const statsRes = await api.get('/api/predictions/stats');
      setStats(statsRes.data.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="spinner-container" style={{ height: '60vh' }}>
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert-custom alert-custom-error">
        <span>⚠️</span> {error}
      </div>
    );
  }

  return (
    <div>
      {/* Page Title Header */}
      <div className="page-header">
        <h2 className="page-title">Security Overview</h2>
        <p className="page-subtitle">Simple credit card transaction prediction analytics.</p>
      </div>

      {/* KPI Stats Panel Grid */}
      <div className="kpi-grid">
        <KPICard
          title="Total Predictions"
          value={stats.totalTransactions.toLocaleString()}
          icon={<span style={{ fontSize: 32 }}>💳</span>}
          color="primary"
          subtitle="Analyzed by XGBoost Model"
        />
        <KPICard
          title="Fraudulent Flags"
          value={stats.fraudTransactions.toLocaleString()}
          icon={<span style={{ fontSize: 32 }}>⚠️</span>}
          color="error"
          subtitle="Flagged and quarantined"
        />
        <KPICard
          title="Legitimate Volume"
          value={stats.legitTransactions.toLocaleString()}
          icon={<span style={{ fontSize: 32 }}>✅</span>}
          color="success"
          subtitle="Passed fraud criteria"
        />
      </div>
    </div>
  );
};

export default Dashboard;
