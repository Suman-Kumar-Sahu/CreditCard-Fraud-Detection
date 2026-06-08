const Prediction = require('../models/Prediction');
const mlService = require('../services/mlService');

exports.createPrediction = async (req, res, next) => {
  try {
    const { time, amount, vFeatures } = req.body;

    if (time === undefined || amount === undefined || !vFeatures) {
      res.status(400);
      throw new Error('Please include time, amount, and vFeatures (v1-v28)');
    }

    for (let i = 1; i <= 28; i++) {
      if (vFeatures[`v${i}`] === undefined) {
        res.status(400);
        throw new Error(`Missing feature: v${i}`);
      }
    }

    const predictionInput = {
      time,
      amount,
      vFeatures,
    };

    const mlResult = await mlService.getPrediction(predictionInput);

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

exports.getPredictions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, prediction, minAmount, maxAmount } = req.query;

    const query = {};

    if (req.user) {
      query.userId = req.user.id;
    }

    if (prediction) {
      query.prediction = prediction;
    }

    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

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

exports.getPredictionStats = async (req, res, next) => {
  try {
    const query = {};

    if (req.user) {
      query.userId = req.user.id;
    }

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
