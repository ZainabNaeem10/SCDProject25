// db/mongo.js
const mongoose = require('mongoose');
require('dotenv').config(); 

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27018/nodevault';

if (!MONGO_URI) {
  console.error('Error: MONGO_URI is not defined in .env');
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

module.exports = mongoose;
