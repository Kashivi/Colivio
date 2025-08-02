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

    const seller = await Seller.findOne({ email });
    if (!seller) return res.status(400).json({ message: 'Seller not found' });

    const isMatch = await seller.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: seller._id, email: seller.email, role: 'seller' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Login successful',
      token,
      role: 'seller',
      seller: {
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
