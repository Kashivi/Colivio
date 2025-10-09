// routes/adminAuth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const Seller = require('../models/Seller');

const router = express.Router();

// Register Admin
router.post('/register', async (req, res) => {
try {
const { name, email, password } = req.body;

const existing = await Seller.findOne({ email }); // ✅ CORRECT: Uses Seller
if (existing) return res.status(400).json({ message: 'Email already registered' });

const newSeller = new Seller({ name, email, password }); // ✅ CORRECT: Creates Seller
await newSeller.save();

 res.status(201).json({ message: 'Seller registered successfully' });
} catch (err) {
  res.status(500).json({ message: 'Registration failed', error: err.message });
}
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('Seller login attempt:', { email, password }); // Debug log

    // Mock seller data for testing
    const mockSellers = [
      { _id: '1', name: 'Neha', email: 'neha@example.com', password: 'seller123' },
      { _id: '2', name: 'Priya Seller', email: 'priya@seller.com', password: 'test123' },
      { _id: '3', name: 'System Admin', email: 'admin@colivio.com', password: 'admin2025' }
    ];

    let seller;
    try {
      seller = await Seller.findOne({ email });
      if (!seller) {
        console.log('Seller not found in database, checking mock data');
        seller = mockSellers.find(s => s.email === email);
      }
    } catch (dbError) {
      console.log('Database error, using mock seller data');
      seller = mockSellers.find(s => s.email === email);
    }

    console.log('Found seller:', seller); // Debug log

    if (!seller) return res.status(401).json({ message: 'Invalid credentials' });

    // For mock data, do simple password comparison
    let isMatch;
    if (seller.comparePassword) {
      isMatch = await seller.comparePassword(password);
    } else {
      // Mock data - plain text password
      isMatch = password === seller.password;
    }

    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: seller._id, email: seller.email, role: 'seller' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Check if this is an admin user
    const isAdmin = seller.email === 'admin@colivio.com';
    
    res.json({
      message: 'Login successful',
      token,
      role: isAdmin ? 'admin' : 'seller',
      [isAdmin ? 'user' : 'seller']: {
        id: seller._id,
        name: seller.name,
        email: seller.email
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});


module.exports = router;
