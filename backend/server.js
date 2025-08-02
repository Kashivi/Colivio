const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB setup
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/colivio', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
mongoose.connection.on('connected', () => {
  console.log('MongoDB connected');
});
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

// ✅ Seller Login
const sellerAuthRoutes = require('./routes/sellerAuth');
app.use('/api/seller', sellerAuthRoutes);

const userRoutes = require('./routes/userRoutes');
app.use('/api/user/profile-data', userRoutes); 

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const userAuthRoutes = require('./routes/userAuth');
app.use('/api/user', userAuthRoutes);

const technicianAuthRoutes = require('./routes/technicianAuth');


app.use('/api/technician', technicianAuthRoutes);

const roommateRoutes = require('./routes/roommateRoutes'); // This file you'll create

// 2. Use the new roommate routes
// The path '/api/omnidium' is a suggestion. You can choose any path,
// but it should be distinct and clear that it's for AI integration.
// For example, '/api/ai-integrations' or '/api/roommate-ai'
app.use('/api/omnidium', roommateRoutes);
// Requests to 'https://your-backend-domain.com/api/omnidium/match-roommates' will now be handled.

// --- End NEW ADDITION ---


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

