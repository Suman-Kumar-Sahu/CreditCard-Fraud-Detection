import React from 'react';

const ShapExplainability = ({ shapValues, baseValue, predictionResult }) => {
  if (!shapValues || Object.keys(shapValues).length === 0) {
    return (
      <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '13px' }}>
        No explainability data available.
      </div>
    );
  }

  // 1. Process SHAP values: parse, sort by absolute impact
  const shapList = Object.entries(shapValues).map(([feature, val]) => ({
    feature,
    value: parseFloat(val),
    absVal: Math.abs(parseFloat(val)),
  }));

  // Sort descending by absolute impact
  shapList.sort((a, b) => b.absVal - a.absVal);

  // Keep top 10 features for clean visualization
  const topFeatures = shapList.slice(0, 10);

  // Determine max absolute value for scaling the bar widths
  const maxAbsVal = Math.max(...topFeatures.map((f) => f.absVal), 0.1);

  return (
    <div style={{ padding: '4px 0' }}>
      {/* Title & Help */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <h4 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>
            AI Decision Explanation (SHAP)
          </h4>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'help' }} title="SHAP values show how much each transaction feature pushed the prediction score away from the model's average baseline.">❓</span>
        </div>
        <span 
          style={{
            fontSize: '11px',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '4px 8px',
            color: 'var(--text-secondary)',
            fontWeight: 600
          }}
        >
          Base Expectation: {baseValue ? baseValue.toFixed(2) : '0.00'}
        </span>
      </div>

      {/* Axis Guide */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '11px' }}>
          ← Pushes toward Legitimate
        </span>
        <span style={{ color: 'var(--error)', fontWeight: 700, fontSize: '11px' }}>
          Pushes toward Fraud →
        </span>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', marginBottom: '16px' }} />

      {/* SHAP Bars list */}
      <div className="shap-bar-container">
        {topFeatures.map((f) => {
          const isPositive = f.value > 0;
          const percentage = (f.absVal / maxAbsVal) * 50; // Max width is 50% from center

          return (
            <div key={f.feature} className="shap-row">
              {/* Feature name label */}
              <div className="shap-label">
                {f.feature}
              </div>

              {/* Bar Wrapper */}
              <div className="shap-track">
                {/* Center line */}
                <div className="shap-center-line" />

                {/* Left (Negative / Legit) Bar */}
                {!isPositive && (
                  <div
                    className="shap-bar-left"
                    style={{ width: `${percentage}%` }}
                  />
                )}

                {/* Right (Positive / Fraud) Bar */}
                {isPositive && (
                  <div
                    className="shap-bar-right"
                    style={{ width: `${percentage}%` }}
                  />
                )}
              </div>

              {/* SHAP value label */}
              <div 
                className="shap-value-text"
                style={{ color: isPositive ? 'var(--error)' : 'var(--success)' }}
              >
                {isPositive ? `+${f.value.toFixed(3)}` : f.value.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Decision Summary Text */}
      <div 
        style={{ 
          marginTop: '20px', 
          padding: '12px', 
          borderRadius: '8px', 
          backgroundColor: 'var(--bg-primary)', 
          border: '1px solid var(--border-color)',
          textAlign: 'left'
        }}
      >
        <span style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: 1.4, display: 'block' }}>
          {predictionResult === 'Fraud' ? (
            <span>
              <strong>Decision Summary:</strong> Features like{' '}
              <span style={{ color: 'var(--error)', fontWeight: 600 }}>
                {topFeatures.filter((f) => f.value > 0).map((f) => f.feature).slice(0, 3).join(', ')}
              </span>{' '}
              exhibited anomalies pushing the log-odds up, indicating fraudulent signatures.
            </span>
          ) : (
            <span>
              <strong>Decision Summary:</strong> Feature signatures were aligned with baseline values. Strong negative vectors{' '}
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                {topFeatures.filter((f) => f.value < 0).map((f) => f.feature).slice(0, 3).join(', ')}
              </span>{' '}
              cancelled out fraud indicators.
            </span>
          )}
        </span>
      </div>
    </div>
  );
};

export default ShapExplainability;
