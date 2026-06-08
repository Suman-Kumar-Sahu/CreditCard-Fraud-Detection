const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');

const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const predictionRoutes = require('./routes/predictions');

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/predictions', predictionRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Credit Card Fraud Detection System REST API',
    status: 'Running',
  });
});

app.use((req, res, next) => {
  res.status(404);
  next(new Error(`API Resource Not Found - ${req.originalUrl}`));
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Express Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
