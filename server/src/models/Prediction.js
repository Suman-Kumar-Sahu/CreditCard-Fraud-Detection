const mongoose = require('mongoose');

const PredictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    time: {
      type: Number,
      required: [true, 'Time step is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Transaction amount is required'],
    },
    vFeatures: {
      v1: { type: Number, required: true },
      v2: { type: Number, required: true },
      v3: { type: Number, required: true },
      v4: { type: Number, required: true },
      v5: { type: Number, required: true },
      v6: { type: Number, required: true },
      v7: { type: Number, required: true },
      v8: { type: Number, required: true },
      v9: { type: Number, required: true },
      v10: { type: Number, required: true },
      v11: { type: Number, required: true },
      v12: { type: Number, required: true },
      v13: { type: Number, required: true },
      v14: { type: Number, required: true },
      v15: { type: Number, required: true },
      v16: { type: Number, required: true },
      v17: { type: Number, required: true },
      v18: { type: Number, required: true },
      v19: { type: Number, required: true },
      v20: { type: Number, required: true },
      v21: { type: Number, required: true },
      v22: { type: Number, required: true },
      v23: { type: Number, required: true },
      v24: { type: Number, required: true },
      v25: { type: Number, required: true },
      v26: { type: Number, required: true },
      v27: { type: Number, required: true },
      v28: { type: Number, required: true },
    },
    prediction: {
      type: String,
      enum: ['Fraud', 'Legitimate'],
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
    },
    shapValues: {
      type: Map,
      of: Number,
      required: false,
    },
    baseValue: {
      type: Number,
      default: 0.0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for pagination and sorting
PredictionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Prediction', PredictionSchema);
