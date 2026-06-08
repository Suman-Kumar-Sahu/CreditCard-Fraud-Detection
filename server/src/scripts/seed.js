const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from server root
dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Prediction = require('../models/Prediction');

const seedData = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fraud_detection';
    console.log(`Connecting to database at ${uri}...`);
    await mongoose.connect(uri);
    console.log('Connected to MongoDB.');

    // Clear existing data
    console.log('Clearing existing database collections...');
    await User.deleteMany({});
    await Prediction.deleteMany({});
    console.log('Database collections cleared.');

    // 1. Seed Users (Standard users, no role field needed)
    console.log('Seeding user accounts...');
    const demoUser = new User({
      name: 'Demo Investigator',
      email: 'user@fraudshield.com',
      password: 'user123',
    });
    const alternateUser = new User({
      name: 'System Inspector',
      email: 'admin@fraudshield.com',
      password: 'admin123',
    });

    await demoUser.save();
    await alternateUser.save();
    console.log('Users seeded successfully:');
    console.log(`- Account 1: user@fraudshield.com / user123`);
    console.log(`- Account 2: admin@fraudshield.com / admin123`);

    // Helper to generate vFeatures
    const generateVFeatures = () => {
      const v = {};
      for (let i = 1; i <= 28; i++) {
        v[`v${i}`] = parseFloat((Math.random() * 4 - 2).toFixed(4)); // random float between -2 and 2
      }
      return v;
    };

    // 2. Seed Predictions
    console.log('Seeding prediction history...');
    
    // We will generate predictions spanning the last 6 months
    const now = new Date();
    const predictionsToInsert = [];

    const totalTxToSeed = 60;
    
    for (let i = 0; i < totalTxToSeed; i++) {
      // Spread predictions over the last 60 days
      const txDate = new Date();
      const daysAgo = Math.floor(Math.random() * 60);
      txDate.setDate(now.getDate() - daysAgo);
      txDate.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

      const isFraud = Math.random() < 0.15; // ~15% fraud rate
      const amount = isFraud 
        ? parseFloat((Math.random() * 1500 + 500).toFixed(2)) // Fraud is larger
        : parseFloat((Math.random() * 120 + 5).toFixed(2)); // Legitimate is smaller

      const result = isFraud ? 'Fraud' : 'Legitimate';
      const confidence = isFraud
        ? parseFloat((Math.random() * 15 + 82).toFixed(2)) // 82% to 97% confidence
        : parseFloat((Math.random() * 8 + 92).toFixed(2)); // 92% to 100% confidence

      // Assign to demoUser or alternateUser
      const txUserId = Math.random() < 0.6 ? demoUser._id : alternateUser._id;

      // Mock SHAP values for each prediction
      const shapValues = new Map();
      shapValues.set('Amount', parseFloat((Math.random() * 2 - 1).toFixed(4)));
      shapValues.set('Time', parseFloat((Math.random() * 2 - 1).toFixed(4)));
      for (let j = 1; j <= 5; j++) {
        shapValues.set(`V${j}`, parseFloat((Math.random() * 4 - 2).toFixed(4)));
      }

      const pred = new Prediction({
        userId: txUserId,
        time: Math.floor(Math.random() * 172800),
        amount,
        vFeatures: generateVFeatures(),
        prediction: result,
        confidence,
        shapValues,
        baseValue: parseFloat((Math.random() * 0.5 - 0.25).toFixed(4)),
        createdAt: txDate,
        updatedAt: txDate,
      });

      predictionsToInsert.push(pred);
    }

    // Save predictions in bulk
    await Prediction.insertMany(predictionsToInsert);

    console.log(`Seeded ${predictionsToInsert.length} prediction history records.`);
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
};

seedData();
