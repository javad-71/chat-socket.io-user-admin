// db.js
const mongoose = require('mongoose');

const mongoURI = 'mongodb://localhost:27017/chat';

async function connectDB() {
  try {
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
  
    throw error;
  }
}

module.exports = connectDB;