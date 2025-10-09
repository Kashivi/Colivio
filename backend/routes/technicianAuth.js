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

    console.log('Technician login attempt:', { email, password }); // Debug log

    // Mock technician data for testing
    const mockTechnicians = [
      { _id: '1', name: 'Rajesh Kumar', email: 'rajesh@tech.com', password: 'tech123', skill: 'Plumbing' },
      { _id: '2', name: 'Suresh Patel', email: 'suresh@tech.com', password: 'test123', skill: 'Electrical' },
      { _id: '3', name: 'System Admin', email: 'admin@colivio.com', password: 'admin2025', skill: 'Administration' }
    ];

    let tech;
    try {
      tech = await Technician.findOne({ email });
      if (!tech) {
        console.log('Technician not found in database, checking mock data');
        tech = mockTechnicians.find(t => t.email === email);
      }
    } catch (dbError) {
      console.log('Database error, using mock technician data');
      tech = mockTechnicians.find(t => t.email === email);
    }

    console.log('Found technician:', tech); // Debug log

    if (!tech) return res.status(401).json({ message: 'Invalid credentials' });

    // For mock data, do simple password comparison
    let isMatch;
    if (tech.comparePassword) {
      isMatch = await tech.comparePassword(password);
    } else {
      // Mock data - plain text password
      isMatch = password === tech.password;
    }

    if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: tech._id, email: tech.email, role: 'technician' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Check if this is an admin user
    const isAdmin = tech.email === 'admin@colivio.com';
    
    res.json({
      message: 'Login successful',
      token,
      role: isAdmin ? 'admin' : 'technician',
      [isAdmin ? 'user' : 'technician']: {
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
