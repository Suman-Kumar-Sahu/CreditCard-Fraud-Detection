import React, { useState } from 'react';
import api from '../services/api';
import ShapExplainability from './ShapExplainability';

const TransactionForm = () => {
  const [time, setTime] = useState('3600');
  const [amount, setAmount] = useState('125.00');
  
  // Set up V1-V28 initial states
  const [vFeatures, setVFeatures] = useState(() => {
    const initial = {};
    for (let i = 1; i <= 28; i++) {
      initial[`v${i}`] = '0.00';
    }
    return initial;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null); // stores { transaction, prediction }

  const handleVChange = (e) => {
    const { name, value } = e.target;
    setVFeatures((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Generates typical features of a legitimate transaction
  const generateLegit = () => {
    setTime(Math.floor(Math.random() * 172800).toString());
    setAmount((Math.random() * 500).toFixed(2));
    
    const newV = {};
    for (let i = 1; i <= 28; i++) {
      newV[`v${i}`] = ((Math.random() - 0.5) * 1.5).toFixed(3);
    }
    setVFeatures(newV);
    setError(null);
    setResult(null);
  };

  // Generates typical features of a fraudulent transaction
  const generateFraud = () => {
    setTime(Math.floor(Math.random() * 172800).toString());
    setAmount((1000 + Math.random() * 8000).toFixed(2)); // High transaction amount
    
    const newV = {};
    for (let i = 1; i <= 28; i++) {
      newV[`v${i}`] = ((Math.random() - 0.5) * 1.2).toFixed(3);
    }
    
    // Inject anomalies typical of credit fraud (PCA anomalies)
    newV['v14'] = (-4.5 - Math.random() * 4).toFixed(3);
    newV['v17'] = (-4.0 - Math.random() * 3).toFixed(3);
    newV['v12'] = (-3.5 - Math.random() * 3).toFixed(3);
    newV['v10'] = (-3.0 - Math.random() * 2).toFixed(3);
    
    setVFeatures(newV);
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    // Format fields
    const payload = {
      time: parseFloat(time),
      amount: parseFloat(amount),
      vFeatures: {},
    };

    for (let i = 1; i <= 28; i++) {
      payload.vFeatures[`v${i}`] = parseFloat(vFeatures[`v${i}`]);
    }

    try {
      const res = await api.post('/api/predictions', payload);
      setResult(res.data.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred. Make sure parameters are valid numbers.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid-container">
      {/* Form Card */}
      <div className="col-7">
        <div className="card-custom">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>
              Transaction Prediction Tool
            </h3>
            
            {/* Helper Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={generateLegit}
              >
                <span>✨</span> Gen Legit
              </button>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={generateFraud}
              >
                <span>✨</span> Gen Fraud
              </button>
            </div>
          </div>

          {error && (
            <div className="alert-custom alert-custom-error">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid-container" style={{ gap: '16px', marginBottom: '16px' }}>
              <div className="col-6">
                <div className="form-group">
                  <label className="form-label">Time (seconds elapsed)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="col-6">
                <div className="form-group">
                  <label className="form-label">Amount ($)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    step="any"
                  />
                </div>
              </div>
            </div>

            {/* V1-V28 Accordion features */}
            <details className="accordion-custom" style={{ marginBottom: '24px' }}>
              <summary className="accordion-summary-custom">
                <span>Modify PCA Dimensional Features (V1 - V28)</span>
                <span>▼</span>
              </summary>
              <div className="accordion-details-custom">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '12px' }}>
                  {Array.from({ length: 28 }, (_, i) => {
                    const num = i + 1;
                    const name = `v${num}`;
                    return (
                      <div key={name} className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '11px' }}>V{num}</label>
                        <input
                          type="text"
                          className="form-input"
                          name={name}
                          value={vFeatures[name]}
                          onChange={handleVChange}
                          style={{ padding: '6px 8px', fontSize: '12px' }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </details>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ marginRight: '8px' }}></div>
                  Evaluating Transaction...
                </>
              ) : (
                <>
                  Analyze Transaction <span>→</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Prediction Results Card */}
      <div className="col-5">
        {result ? (
          <div 
            className={`card-custom ${result.prediction.prediction === 'Fraud' ? 'glow-error' : ''}`}
            style={{
              height: '100%',
              borderColor: result.prediction.prediction === 'Fraud' ? 'var(--error)' : 'var(--success)',
              borderWidth: '1px',
              borderStyle: 'solid'
            }}
          >
            {/* Header result */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div 
                className="avatar-circle" 
                style={{ 
                  backgroundColor: result.prediction.prediction === 'Fraud' ? 'var(--error)' : 'var(--success)', 
                  width: '52px', 
                  height: '52px',
                  fontSize: '22px'
                }}
              >
                {result.prediction.prediction === 'Fraud' ? '⚠️' : '✅'}
              </div>
              <div>
                <h3 style={{ 
                  color: result.prediction.prediction === 'Fraud' ? 'var(--error)' : 'var(--success)', 
                  fontWeight: 800,
                  fontSize: '20px',
                  margin: 0
                }}>
                  {result.prediction.prediction === 'Fraud' ? 'FRAUD DETECTED' : 'LEGITIMATE'}
                </h3>
                <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
                  Model Confidence: <strong>{result.prediction.confidence}%</strong>
                </div>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '16px 0' }} />

            {/* Explanations SHAP chart */}
            <ShapExplainability
              shapValues={result.prediction.shapValues}
              baseValue={result.prediction.baseValue}
              predictionResult={result.prediction.prediction}
            />
          </div>
        ) : (
          <div 
            className="card-custom"
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: 'var(--border-color)',
            }}
          >
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <span style={{ fontSize: '48px', opacity: 0.5, display: 'block', marginBottom: '12px' }}>✨</span>
              <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '16px', margin: 0 }}>
                Awaiting Transaction Analysis
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', maxWidth: '280px', marginInline: 'auto' }}>
                Fill in the form variables manually or click <strong>Gen Legit</strong> or <strong>Gen Fraud</strong> and submit to check.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionForm;
