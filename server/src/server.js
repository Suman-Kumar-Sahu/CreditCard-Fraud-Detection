const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import database connector
const connectDB = require('./config/db');

// Import middlewares
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const predictionRoutes = require('./routes/predictions');

// Establish database connection
connectDB();

const app = express();

// Express middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/predictions', predictionRoutes);

// Base route redirection or welcome message
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Credit Card Fraud Detection System REST API',
    status: 'Running',
  });
});

// Catch-all route handler for unknown endpoints
app.use((req, res, next) => {
  res.status(404);
  next(new Error(`API Resource Not Found - ${req.originalUrl}`));
});

// Global Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Express Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
