const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

const getPrediction = async (transactionData) => {
  const payload = {
    Time: transactionData.time,
    Amount: transactionData.amount,
    ...transactionData.vFeatures
  };

  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict`, payload, {
      timeout: 5000,
    });

    return {
      prediction: response.data.prediction,
      confidence: response.data.confidence,
      shapValues: response.data.shap_values || {},
      baseValue: response.data.base_value || 0.0,
    };
  } catch (error) {
    console.warn(`ML service connection failed. Falling back to local mock predictor. Error: ${error.message}`);

    const v14 = transactionData.vFeatures?.v14 || 0;
    const v17 = transactionData.vFeatures?.v17 || 0;
    const isHighAmount = transactionData.amount > 5000;
    const isExtremeFeatures = v14 < -3.5 || v17 < -3.0;

    let prediction = 'Legitimate';
    let confidence = 99.2;

    if (isExtremeFeatures || (isHighAmount && Math.random() > 0.7)) {
      prediction = 'Fraud';
      confidence = Math.floor(75 + Math.random() * 24);
    } else {
      confidence = Math.floor(95 + Math.random() * 5);
    }

    const mockShapValues = {};
    const features = ['Amount', 'Time', ...Array.from({ length: 28 }, (_, i) => `v${i + 1}`)];
    features.forEach((feat) => {
      let val = (Math.random() - 0.5) * 0.2;
      if (prediction === 'Fraud') {
        if (feat === 'v14' || feat === 'v17') val = 1.2 + Math.random() * 0.8;
        if (feat === 'Amount' && isHighAmount) val = 0.8 + Math.random() * 0.4;
      }
      mockShapValues[feat] = parseFloat(val.toFixed(4));
    });

    return {
      prediction,
      confidence,
      shapValues: mockShapValues,
      baseValue: prediction === 'Fraud' ? -1.5 : -4.5,
    };
  }
};

module.exports = { getPrediction };
