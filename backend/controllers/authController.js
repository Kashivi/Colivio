const jwt = require('jsonwebtoken');
const User = require('../models/User');

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  ...(user.skill ? { skill: user.skill } : {}),
});

// Public self-registration for a fixed role. Admins are never created here
// (use scripts/createAdmin.js).
const register = (role) => async (req, res) => {
  try {
    const { name, email, password, skill } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (role === 'technician' && !skill) {
      return res.status(400).json({ message: 'Skill is required for technicians' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    await User.create({
      name,
      email,
      password,
      role,
      ...(role === 'technician' ? { skill } : {}),
    });

    return res.status(201).json({ message: 'Registered successfully' });
  } catch (err) {
    console.error('Registration error:', err.message);
    return res.status(500).json({ message: 'Registration failed' });
  }
};

// Single login for every role; the role comes from the stored user.
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    if (user.suspended) {
      return res.status(403).json({ message: 'This account has been suspended. Contact support.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: '1d',
    });

    return res.json({ token, role: user.role, user: toPublicUser(user) });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ message: 'Login failed' });
  }
};

module.exports = { register, login };
