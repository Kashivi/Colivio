// routes/technicianAuth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const Technician = require('../models/Technician');

const router = express.Router();

// Technician Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, skill } = req.body;

    const existing = await Technician.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const newTech = new Technician({ name, email, password, skill });
    await newTech.save();

    res.status(201).json({ message: 'Technician registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// Technician Login
// Technician Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const tech = await Technician.findOne({ email });
    if (!tech) return res.status(400).json({ message: 'Technician not found' });

    const isMatch = await tech.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: tech._id, email: tech.email, role: 'technician' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Login successful',
      token,
      role: 'technician',  // ✅ required for frontend
      technician: {
        id: tech._id,
        name: tech.name,
        email: tech.email,
        skill: tech.skill
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Login error', error: err.message });
  }
});


module.exports = router;
