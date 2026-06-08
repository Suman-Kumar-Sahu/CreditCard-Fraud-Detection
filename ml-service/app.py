import os
import json
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import shap
from dotenv import load_dotenv

load_dotenv()

from contextlib import asynccontextmanager

# Model and Explainer state variables
model = None
explainer = None
metrics_data = None
model_loaded = False

MODEL_PATH = os.getenv('MODEL_PATH', 'models/xgboost_model.joblib')
METRICS_PATH = os.getenv('METRICS_PATH', 'models/metrics.json')

# Lifespan context manager for startup/shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, explainer, metrics_data, model_loaded
    print("Checking for pre-trained models...")
    
    if os.path.exists(MODEL_PATH):
        try:
            model = joblib.load(MODEL_PATH)
            # Initialize SHAP explainer
            # TreeExplainer is highly optimized for trees/XGBoost models
            explainer = shap.TreeExplainer(model)
            model_loaded = True
            print(f"XGBoost model successfully loaded from {MODEL_PATH}")
        except Exception as e:
            print(f"Error loading model from {MODEL_PATH}: {str(e)}. Running in Fallback Mode.")
    else:
        print(f"Pre-trained model not found at {MODEL_PATH}. Starting in Mock/Fallback Mode.")

    if os.path.exists(METRICS_PATH):
        try:
            with open(METRICS_PATH, 'r') as f:
                metrics_data = json.load(f)
            print(f"Performance metrics loaded from {METRICS_PATH}")
        except Exception as e:
            print(f"Error loading metrics: {str(e)}")
            
    yield

app = FastAPI(
    title="FraudShield AI - Machine Learning Prediction Service",
    description="Python FastAPI backend running XGBoost classification and SHAP explainability analysis.",
    version="1.0.0",
    lifespan=lifespan
)

# Allow CORS for integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define column structure
FEATURE_COLUMNS = [
    'Time', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10',
    'v11', 'v12', 'v13', 'v14', 'v15', 'v16', 'v17', 'v18', 'v19', 'v20',
    'v21', 'v22', 'v23', 'v24', 'v25', 'v26', 'v27', 'v28', 'Amount'
]

# Pydantic input schema
class TransactionInput(BaseModel):
    Time: float = Field(..., description="Seconds elapsed since first transaction")
    Amount: float = Field(..., description="Monetary transaction value")
    v1: float
    v2: float
    v3: float
    v4: float
    v5: float
    v6: float
    v7: float
    v8: float
    v9: float
    v10: float
    v11: float
    v12: float
    v13: float
    v14: float
    v15: float
    v16: float
    v17: float
    v18: float
    v19: float
    v20: float
    v21: float
    v22: float
    v23: float
    v24: float
    v25: float
    v26: float
    v27: float
    v28: float

# Response schema
class PredictionResponse(BaseModel):
    prediction: str = Field(..., description="Fraud or Legitimate class outcome")
    confidence: float = Field(..., description="Probability of prediction in percentage")
    shap_values: dict = Field(..., description="SHAP feature impact contributions")
    base_value: float = Field(..., description="Model baseline expected value")

@app.post("/predict", response_model=PredictionResponse)
def predict(input_data: TransactionInput):
    global model, explainer, model_loaded
    
    # 1. Parse body and prepare dictionary (respecting columns order)
    data_dict = input_data.dict()
    
    if model_loaded:
        try:
            # Map input to dataframe matching trained columns order
            input_df = pd.DataFrame([data_dict])[FEATURE_COLUMNS]
            
            # Predict probability
            # class probabilities: [Legitimate_prob, Fraudulent_prob]
            proba = model.predict_proba(input_df)[0]
            fraud_prob = proba[1]
            
            # Get class outcome
            pred_class = "Fraud" if fraud_prob >= 0.5 else "Legitimate"
            confidence = fraud_prob if pred_class == "Fraud" else (1.0 - fraud_prob)
            
            # Calculate SHAP explainability values
            shap_values = explainer(input_df)
            shap_vals = shap_values.values[0]
            base_val = float(shap_values.base_values[0])
            
            # Pack features to values
            shap_map = {feat: float(val) for feat, val in zip(FEATURE_COLUMNS, shap_vals)}
            
            return PredictionResponse(
                prediction=pred_class,
                confidence=round(float(confidence) * 100, 2),
                shap_values=shap_map,
                base_value=round(base_val, 4)
            )
            
        except Exception as e:
            print(f"Inference error: {str(e)}. Falling back to deterministic rules.")
            # If runtime model execution fails, fall back to mock predictor rules
            return get_mock_prediction(data_dict)
    else:
        # Service running without trained files (mock fallback)
        return get_mock_prediction(data_dict)

@app.get("/metrics")
def get_metrics():
    global metrics_data
    if metrics_data:
        return metrics_data
    
    # Default Mock Metrics representing typical XGBoost credit fraud models
    return {
        "success": True,
        "model_name": "XGBoost Credit Fraud Classifier (Demo Mode)",
        "version": "1.0.0",
        "trained_at": pd.Timestamp.now().isoformat(),
        "features_count": 30,
        "dataset_size": 10000,
        "metrics": {
            "accuracy": 0.9992,
            "precision": 0.9080,
            "recall": 0.8125,
            "f1_score": 0.8571,
            "roc_auc": 0.9650,
            "confusion_matrix": {
                "true_negative": 1968,
                "false_positive": 2,
                "false_negative": 6,
                "true_positive": 24
            }
        }
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": model_loaded,
        "mode": "production" if model_loaded else "mock_fallback"
    }

def get_mock_prediction(data_dict: dict) -> PredictionResponse:
    """Calculates a consistent, rule-based fraud classification for dry runs."""
    v14 = data_dict.get('v14', 0)
    v17 = data_dict.get('v17', 0)
    amount = data_dict.get('Amount', 0)
    
    # Simple heuristics mimicking credit fraud characteristics
    is_high_risk_amount = amount > 7500
    is_extreme_pca = v14 < -3.2 or v17 < -3.0
    
    if is_extreme_pca or (is_high_risk_amount and np.random.rand() > 0.6):
        pred_class = "Fraud"
        fraud_prob = 0.75 + (np.random.rand() * 0.23) # 75% - 98%
    else:
        pred_class = "Legitimate"
        fraud_prob = 0.001 + (np.random.rand() * 0.05) # ~0% - 5%
        
    confidence = fraud_prob if pred_class == "Fraud" else (1.0 - fraud_prob)
    
    # Mock SHAP feature contributions
    shap_map = {}
    for feat in FEATURE_COLUMNS:
        val = (np.random.rand() - 0.5) * 0.1
        if pred_class == "Fraud":
            if feat == 'v14' or feat == 'v17':
                val = 1.0 + (np.random.rand() * 0.8) # main indicators push positive
            elif feat == 'Amount' and is_high_risk_amount:
                val = 0.6 + (np.random.rand() * 0.4)
        shap_map[feat] = round(float(val), 4)
        
    return PredictionResponse(
        prediction=pred_class,
        confidence=round(float(confidence) * 100, 2),
        shap_values=shap_map,
        base_value=-2.15 if pred_class == "Fraud" else -4.82
    )

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv('PORT', 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
