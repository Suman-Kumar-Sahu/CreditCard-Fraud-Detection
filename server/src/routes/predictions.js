const express = require('express');
const router = express.Router();
const {
  createPrediction,
  getPredictions,
  getPredictionStats,
} = require('../controllers/predictionController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createPrediction);
router.get('/', protect, getPredictions);
router.get('/stats', protect, getPredictionStats);

module.exports = router;
