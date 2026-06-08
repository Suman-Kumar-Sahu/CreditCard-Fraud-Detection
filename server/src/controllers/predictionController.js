const Prediction = require('../models/Prediction');
const mlService = require('../services/mlService');

/**
 * @desc    Create a new transaction and run live fraud detection
 * @route   POST /api/predictions
 * @access  Private
 */
exports.createPrediction = async (req, res, next) => {
  try {
    const { time, amount, vFeatures } = req.body;

    if (time === undefined || amount === undefined || !vFeatures) {
      res.status(400);
      throw new Error('Please include time, amount, and vFeatures (v1-v28)');
    }

    // Ensure all 28 V-features are provided
    for (let i = 1; i <= 28; i++) {
      if (vFeatures[`v${i}`] === undefined) {
        res.status(400);
        throw new Error(`Missing feature: v${i}`);
      }
    }

    // Prepare prediction input payload
    const predictionInput = {
      time,
      amount,
      vFeatures,
    };

    // Call ML microservice
    const mlResult = await mlService.getPrediction(predictionInput);

    // Save Prediction document directly (merging transaction and prediction results)
    const predictionDoc = await Prediction.create({
      userId: req.user ? req.user.id : null,
      time,
      amount,
      vFeatures,
      prediction: mlResult.prediction,
      confidence: mlResult.confidence,
      shapValues: mlResult.shapValues,
      baseValue: mlResult.baseValue,
    });

    res.status(201).json({
      success: true,
      data: {
        prediction: predictionDoc,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all predictions with filters and pagination
 * @route   GET /api/predictions
 * @access  Private
 */
exports.getPredictions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, prediction, minAmount, maxAmount } = req.query;

    const query = {};

    // Standard User sees only their own predictions
    if (req.user) {
      query.userId = req.user.id;
    }

    // Filter by Prediction Result
    if (prediction) {
      query.prediction = prediction;
    }

    // Filter by Amount Range
    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    // Execute paginated query
    const total = await Prediction.countDocuments(query);
    const predictions = await Prediction.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: predictions.length,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
      data: predictions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard summary statistics (Total, Fraud, Legit)
 * @route   GET /api/predictions/stats
 * @access  Private
 */
exports.getPredictionStats = async (req, res, next) => {
  try {
    const query = {};

    if (req.user) {
      query.userId = req.user.id;
    }

    // Run aggregations in parallel
    const [total, fraud, legit] = await Promise.all([
      Prediction.countDocuments(query),
      Prediction.countDocuments({ ...query, prediction: 'Fraud' }),
      Prediction.countDocuments({ ...query, prediction: 'Legitimate' }),
    ]);

    res.json({
      success: true,
      data: {
        totalTransactions: total,
        fraudTransactions: fraud,
        legitTransactions: legit,
      },
    });
  } catch (error) {
    next(error);
  }
};
