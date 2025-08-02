const express = require('express');
const router = express.Router();
const { evaluateBuyerRequest } = require('../controllers/aiApprovalController');

router.post('/evaluate', evaluateBuyerRequest);

module.exports = router;
