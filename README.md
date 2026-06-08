# FraudShield AI - Credit Card Fraud Detection System

FraudShield AI is a full-stack, enterprise-grade Credit Card Fraud Detection System that leverages a MERN stack (MongoDB, Express, React, Node) integrated with a Python FastAPI microservice running an XGBoost classifier and SHAP (SHapley Additive exPlanations) tree model explainability.

## 🚀 Live Prediction Workflow

1. **Submit Form:** The client fills out a transaction (amount, time, and PCA-reduced features $V_1 - V_{28}$).
2. **REST API Ingestion:** The React app sends a `POST /api/transactions` request to the Node.js Express server.
3. **ML Interception:** The Node server proxies the features to the Python FastAPI microservice (`POST /predict`).
4. **XGBoost Inference & SHAP Calculation:** The Python service loads a trained XGBoost model, scores the transaction probability, computes SHAP explainability values (quantifying feature contributions), and returns the results.
5. **Persistence:** The Node server commits the transaction, prediction outputs, and performance metrics to MongoDB.
6. **Real-time Broadcast:** The Node server triggers Socket.IO to broadcast the transaction updates to all active client dashboards.
7. **Email Quarantine Alert:** If classified as Fraud, an automated Nodemailer service triggers an email alert containing transaction details to the system administrator.

---

## 📁 Project Directory Structure

```text
/
├── client/                     # Vite + React.js Frontend
│   ├── src/
│   │   ├── components/         # Nav, Sidebar, KPI Cards, Form, SHAP Chart
│   │   ├── context/            # AuthContext, ThemeContext (Dark/Light mode)
│   │   ├── pages/              # Login, Register, Dashboard, Logs, Monitoring
│   │   ├── services/           # api.js (Axios), socket.js (Socket.IO client)
│   │   ├── App.jsx             # Router and layout grids
│   │   └── index.css           # Styling styles (variables, glassmorphic tokens)
│   ├── Dockerfile
│   └── package.json
│
├── server/                     # Node.js + Express.js API Backend
│   ├── src/
│   │   ├── config/             # Mongoose db, Swagger Spec
│   │   ├── controllers/        # Auth, Transactions, Analytics, Logs controllers
│   │   ├── middleware/         # Auth, Role-check, ErrorHandler
│   │   ├── models/             # User, Transaction, Prediction, ModelLog, AuditLog
│   │   ├── routes/             # REST Route mappings
│   │   ├── services/           # mlService, emailService (Nodemailer)
│   │   └── server.js           # Server entry point
│   ├── Dockerfile
│   └── package.json
│
├── ml-service/                 # FastAPI + XGBoost Python Service
│   ├── models/                 # Model serialization directory
│   ├── app.py                  # Serving REST endpoints (/predict & /metrics)
│   ├── train_model.py          # XGBoost pipeline training script
│   ├── Dockerfile
│   └── requirements.txt
│
└── docker-compose.yml          # Global multi-container deployment configuration
```

---

## 🛠️ Local Environment Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Python 3.9+](https://www.python.org/)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local service running on port 27017 or MongoDB Atlas connection string)

### 1. Database Setup
Ensure your local MongoDB community service is running:
- **Windows:** Check `Services.msc` and verify `MongoDB Server` is status `Running`.

### 2. Python ML Microservice Configuration
1. Navigate to `/ml-service`:
   ```bash
   cd ml-service
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # Windows
   .\venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate
   ```
3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```
4. **Train the XGBoost Model:** Run the training script to generate a synthetic imbalanced credit card dataset and output model files:
   ```bash
   python train_model.py
   ```
   *This saves the files `models/xgboost_model.joblib` and `models/metrics.json`.*
5. Run the FastAPI development server:
   ```bash
   python app.py
   ```
   *FastAPI runs on `http://127.0.0.1:8000`. Test endpoints via Swagger UI at `http://127.0.0.1:8000/docs`.*

### 3. Node.js Backend Configuration
1. Navigate to `/server`:
   ```bash
   cd server
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Create/Configure the `.env` file (already scaffolded):
   ```ini
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/fraud_detection
   JWT_SECRET=super_secret_key_for_jwt_token_auth_982347
   ML_SERVICE_URL=http://127.0.0.1:8000
   # SMTP config for alerts (Leave blank for Ethereal Sandbox mailer fallback)
   SMTP_HOST=smtp.ethereal.email
   SMTP_PORT=587
   SMTP_USER=
   SMTP_PASS=
   ```
4. Seed the database (generates users, transactions, predictions, audit logs, and model logs):
   ```bash
   node src/scripts/seed.js
   ```
5. Start backend:
   ```bash
   npm run dev
   ```
   *Express server runs on port `5000`. View interactive API documentation at `http://localhost:5000/api-docs`.*

### 4. React Client Configuration
1. Navigate to `/client`:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the dev client:
   ```bash
   npm run dev
   ```
   *The React application runs on `http://localhost:3000` (mapped via Vite proxy to route `/api/*` to Node).*

---

## 🔑 Demo Accounts

The system can be initialized with default accounts using the database seeding script:

- **System Administrator:**
  - Email: `admin@fraudshield.com`
  - Password: `admin123`
- **Demo Investigator:**
  - Email: `user@fraudshield.com`
  - Password: `user123`

---

## 🐳 Docker Deployment (One-Command Setup)

For containerized multi-service setups, simply execute this from the workspace root:

```bash
docker-compose up --build
```

- **React Client:** accessible at `http://localhost:3000`
- **Express Backend:** accessible at `http://localhost:5000`
- **FastAPI ML Service:** accessible at `http://localhost:8000`
- **MongoDB Database:** running on port `27017`

---

## 📊 API Endpoint Documentation

### Express Backend Route Tables

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Register user/admin credentials |
| **POST** | `/api/auth/login` | Public | Authenticate user and yield JWT token |
| **GET** | `/api/auth/me` | Protected | Fetch profile of signed-in user |
| **POST** | `/api/transactions` | Protected | Ingest transaction, run predictive model, save prediction |
| **GET** | `/api/transactions` | Protected | Get paginated transactions (Admin views all, User views own) |
| **GET** | `/api/transactions/:id/prediction` | Protected | Fetch transaction data + SHAP values for details modals |
| **GET** | `/api/transactions/export` | Admin Only | Stream and download logs as CSV or PDF documents |
| **GET** | `/api/analytics/stats` | Protected | Return Total counts, Legit count, Fraud count, Fraud Rate |
| **GET** | `/api/analytics/charts` | Protected | Returns line trend datasets, pie breakdowns, and latencies |
| **GET** | `/api/predictions/metrics` | Admin Only | Get confusion matrix, accuracy, precision, F1-scores |
| **GET** | `/api/predictions/logs` | Admin Only | Fetch historical model latencies and errors |
| **GET** | `/api/audit-logs` | Admin Only | Fetch audit timelines of system activities |

---

## ☁️ Deployment Instructions

### Frontend (Vercel)
1. Push `/client` folder contents to a Git repository.
2. In Vercel, import the repository and choose **Vite** as the framework.
3. Add Rewrite rules to `vercel.json` if proxying server requests in production:
   ```json
   {
     "rewrites": [{ "source": "/api/(.*)", "destination": "https://your-backend.render.com/api/$1" }]
   }
   ```
4. Click Deploy.

### Backend & ML Service (Render / Railway)
1. Set up Express backend and FastAPI python service as separate web services.
2. Bind appropriate environment variables:
   - For backend: Set `MONGODB_URI` pointing to MongoDB Atlas connection string and `ML_SERVICE_URL` pointing to Render's FastAPI URL.
   - For ML service: Run using python build commands (e.g., `uvicorn app:app --host 0.0.0.0 --port $PORT`).

### MongoDB Atlas
1. Deploy a free cluster on MongoDB Atlas.
2. Whitelist network IP connections (set `0.0.0.0/0` for generic cloud backend bindings).
3. Copy the cluster connection string and bind to `MONGODB_URI` environment variables.
