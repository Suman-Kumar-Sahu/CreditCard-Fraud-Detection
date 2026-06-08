import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.datasets import make_classification
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix
import xgboost as xgb
import joblib

def main():
    print("Initializing Credit Card Fraud XGBoost Model Training...")
    
    # Create models directory
    os.makedirs('models', exist_ok=True)
    
    # Check if real Kaggle dataset exists
    data_path = 'data/creditcard.csv'
    if os.path.exists(data_path):
        print(f"Found Kaggle dataset at {data_path}. Loading data...")
        df = pd.read_csv(data_path)
        X = df.drop(columns=['Class'])
        y = df['Class']
    else:
        print("Kaggle dataset not found. Generating high-quality synthetic fraud dataset...")
        
        # We generate a dataset of 10,000 samples, 30 features (Time, Amount, V1-V28)
        # 28 features represent V1-V28, and we add Time & Amount manually
        X_raw, y_raw = make_classification(
            n_samples=10000,
            n_features=28,
            n_informative=24,
            n_redundant=4,
            weights=[0.985, 0.015],  # 1.5% fraud rate, highly imbalanced
            random_state=42
        )
        
        # Format as a nice dataframe
        cols = [f'v{i}' for i in range(1, 29)]
        df_x = pd.DataFrame(X_raw, columns=cols)
        
        # Add Time (0 to 172792 seconds - 2 days)
        df_x['Time'] = np.random.randint(0, 172800, size=len(df_x))
        
        # Add Amount (log-normal distribution to look like actual money amounts)
        df_x['Amount'] = np.random.lognormal(mean=3.5, sigma=1.5, size=len(df_x)).round(2)
        
        # Reorder columns to match standard format
        cols_ordered = ['Time'] + cols + ['Amount']
        X = df_x[cols_ordered]
        y = pd.Series(y_raw)
        
        print(f"Synthetic dataset created: {len(X)} samples, {y.sum()} fraud cases ({ (y.sum()/len(y)*100):.2f}% fraud rate).")

    # Split dataset
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Account for class imbalance in XGBoost
    ratio = float(np.sum(y_train == 0)) / np.sum(y_train == 1)
    print(f"Training XGBoost model (imbalance ratio: {ratio:.2f})...")
    
    # Initialize & train XGBoost
    model = xgb.XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        scale_pos_weight=ratio,  # heavy weight on fraud samples
        eval_metric='logloss',
        use_label_encoder=False,
        random_state=42
    )
    
    model.fit(X_train, y_train)
    print("Model training completed.")
    
    # Evaluate model
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_proba)
    tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()
    
    metrics = {
        "success": True,
        "model_name": "XGBoost Credit Fraud Classifier",
        "version": "1.0.0",
        "trained_at": pd.Timestamp.now().isoformat(),
        "features_count": X.shape[1],
        "dataset_size": len(X),
        "metrics": {
            "accuracy": float(acc),
            "precision": float(prec),
            "recall": float(rec),
            "f1_score": float(f1),
            "roc_auc": float(auc),
            "confusion_matrix": {
                "true_negative": int(tn),
                "false_positive": int(fp),
                "false_negative": int(fn),
                "true_positive": int(tp)
            }
        }
    }
    
    # Save model
    model_file = 'models/xgboost_model.joblib'
    joblib.dump(model, model_file)
    print(f"Model saved to {model_file}")
    
    # Save metrics
    metrics_file = 'models/metrics.json'
    with open(metrics_file, 'w') as f:
        json.dump(metrics, f, indent=4)
    print(f"Performance metrics saved to {metrics_file}")
    print("Training Pipeline Executed Successfully!")

if __name__ == "__main__":
    main()
