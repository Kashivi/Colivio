const express = require('express');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register('user'));
// Same handler for every role; the response's role comes from the stored user.
router.post('/login', login);

module.exports = router;
