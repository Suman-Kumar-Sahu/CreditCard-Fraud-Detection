import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ShapExplainability from '../components/ShapExplainability';

const PredictionHistory = () => {
  // Table lists states
  const [predictions, setPredictions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [predictionFilter, setPredictionFilter] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  // Modal detail states
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  const fetchPredictions = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: 10,
        prediction: predictionFilter || undefined,
        minAmount: minAmount || undefined,
        maxAmount: maxAmount || undefined,
      };

      const res = await api.get('/api/predictions', { params });
      setPredictions(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch (err) {
      console.error(err);
      setError('Failed to load prediction history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [page]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1); // Reset to first page
    fetchPredictions();
  };

  const handleResetFilters = () => {
    setPredictionFilter('');
    setMinAmount('');
    setMaxAmount('');
    setPage(1);
    // Trigger update asynchronously
    setTimeout(fetchPredictions, 50);
  };

  const handleOpenDetails = (item) => {
    setSelectedTx({
      transaction: item,
      prediction: item,
    });
    setDetailOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailOpen(false);
    setSelectedTx(null);
  };

  return (
    <div>
      {/* Title */}
      <div className="page-header">
        <h2 className="page-title">Prediction History</h2>
        <p className="page-subtitle">Index of all logged transaction prediction assessments.</p>
      </div>

      {/* Filter panel card */}
      <div className="card-custom" style={{ marginBottom: '24px' }}>
        <form onSubmit={handleFilterSubmit}>
          <div className="grid-container" style={{ gap: '16px', alignItems: 'flex-end' }}>
            <div className="col-4">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">XGBoost Status</label>
                <select
                  className="form-input form-select"
                  value={predictionFilter}
                  onChange={(e) => setPredictionFilter(e.target.value)}
                >
                  <option value="">All Classifications</option>
                  <option value="Fraud">Fraudulent</option>
                  <option value="Legitimate">Legitimate</option>
                </select>
              </div>
            </div>
            <div className="col-4" style={{ gridColumn: 'span 2' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Min Amount ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  placeholder="Min"
                />
              </div>
            </div>
            <div className="col-4" style={{ gridColumn: 'span 2' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Max Amount ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  placeholder="Max"
                />
              </div>
            </div>
            <div className="col-4" style={{ gridColumn: 'span 4', display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>
                🔍 Apply Filters
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters} style={{ flexGrow: 1 }}>
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Predictions Table */}
      {error && (
        <div className="alert-custom alert-custom-error">
          <span>⚠️</span> {error}
        </div>
      )}

      {loading ? (
        <div className="spinner-container" style={{ margin: '80px 0' }}>
          <div className="spinner spinner-lg"></div>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Prediction ID</th>
                  <th>Time-Step</th>
                  <th>Amount</th>
                  <th>AI Classification</th>
                  <th>Confidence</th>
                  <th>Timestamp</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {predictions.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                      No predictions found matching search criteria.
                    </td>
                  </tr>
                ) : (
                  predictions.map((item) => {
                    const isFraud = item.prediction === 'Fraud';
                    return (
                      <tr key={item._id}>
                        <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>{item._id}</td>
                        <td>{item.time}s</td>
                        <td style={{ fontWeight: 600 }}>${item.amount.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${isFraud ? 'badge-danger' : 'badge-success'}`}>
                            {item.prediction || 'Pending'}
                          </span>
                        </td>
                        <td>{item.confidence ? `${item.confidence.toFixed(1)}%` : 'N/A'}</td>
                        <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {new Date(item.createdAt).toLocaleString()}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenDetails(item)}
                          >
                            👁️ Explain
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <button 
                type="button"
                className="pagination-btn" 
                disabled={page === 1}
                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              >
                &laquo;
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`pagination-btn ${page === p ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button 
                type="button"
                className="pagination-btn" 
                disabled={page === totalPages}
                onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
              >
                &raquo;
              </button>
            </div>
          )}
        </>
      )}

      {/* Details Dialog containing SHAP explanation */}
      {detailOpen && selectedTx && (
        <div className="modal-overlay" onClick={handleCloseDetails}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Prediction Diagnostic Profile</h3>
              <button type="button" className="modal-close-btn" onClick={handleCloseDetails}>&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Stats overview */}
                <div 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)', 
                    gap: '12px', 
                    backgroundColor: 'var(--bg-primary)', 
                    padding: '16px', 
                    borderRadius: '12px', 
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ gridColumn: 'span 1' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block' }}>Prediction ID</span>
                    <strong style={{ fontSize: '11px', fontFamily: 'monospace', display: 'block', wordBreak: 'break-all' }}>{selectedTx.transaction._id}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 1', paddingLeft: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block' }}>Amount</span>
                    <strong style={{ fontSize: '14px', color: selectedTx.prediction.prediction === 'Fraud' ? 'var(--error)' : 'var(--success)' }}>
                      ${selectedTx.transaction.amount.toFixed(2)}
                    </strong>
                  </div>
                  <div style={{ gridColumn: 'span 1', paddingLeft: '8px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block' }}>Time Step</span>
                    <strong style={{ fontSize: '14px' }}>{selectedTx.transaction.time}s</strong>
                  </div>
                </div>

                {/* SHAP Chart */}
                <ShapExplainability
                  shapValues={selectedTx.prediction.shapValues}
                  baseValue={selectedTx.prediction.baseValue}
                  predictionResult={selectedTx.prediction.prediction}
                />

                {/* V1-V28 Values Accordion */}
                <details className="accordion-custom" style={{ marginTop: '8px' }}>
                  <summary className="accordion-summary-custom">
                    <span>Inspect Original Feature Matrix (V1 - V28)</span>
                    <span>▼</span>
                  </summary>
                  <div className="accordion-details-custom">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '8px' }}>
                      {Object.entries(selectedTx.transaction.vFeatures || {}).map(([feat, val]) => (
                        <div key={feat} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '4px' }}>
                          <span style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', display: 'block', color: 'var(--text-secondary)' }}>{feat}</span>
                          <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 600 }}>{typeof val === 'number' ? val.toFixed(3) : parseFloat(val).toFixed(3)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleCloseDetails}>
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionHistory;
