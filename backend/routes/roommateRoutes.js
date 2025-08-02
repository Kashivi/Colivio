// routes/roommateRoutes.js
const express = require('express');
const router = express.Router();
// Assuming you have a connection to MongoDB and a User/Profile model
// const UserProfile = require('../models/UserProfile'); // Replace with your actual model

// Middleware to verify API Key (HIGHLY RECOMMENDED FOR SECURITY)
const verifyOmnidiumAPIKey = (req, res, next) => {
    const apiKey = req.headers['x-omnidium-api-key']; // Or 'authorization', etc.
    // THIS IS A MOCK API KEY. GENERATE A STRONG, UNIQUE ONE FOR PRODUCTION.
    if (apiKey === process.env.OMNIDIUM_SECRET_API_KEY) {
        next(); // API Key is valid, proceed
    } else {
        res.status(401).json({ message: 'Unauthorized: Invalid API Key' });
    }
};

// Endpoint for roommate matching or compatibility checking
// This will be the API URL you put in Omnidium
router.post('/match-roommates', verifyOmnidiumAPIKey, async (req, res) => {
    try {
        const { gender, bedtime, noiseLevel, smokingPreference, interests, existingUserId } = req.body;

        // --- Your Actual Roommate Matching/Compatibility Logic ---
        // 1. Query MongoDB for potential roommate profiles based on initial criteria.
        //    Example: Find profiles where gender matches, or within certain preferences.
        // 2. Implement your matching algorithm:
        //    - Calculate compatibility scores based on preferences.
        //    - Consider existingUserId if you're matching an existing user.
        // 3. Fetch data from your MongoDB models.
        //    const potentialMatches = await UserProfile.find({ gender: gender, /* other criteria */ });
        //    const currentUserProfile = await UserProfile.findById(existingUserId);

        // MOCK LOGIC - Replace with your real MongoDB queries and algorithm
        console.log('Received matching request from Omnidium:', req.body);
        const mockMatches = [
            { id: 'user123', name: 'Alice', compatibilityScore: 90, reasons: ['Shared interests', 'Similar bedtime'] },
            { id: 'user456', name: 'Bob', compatibilityScore: 75, reasons: ['No smoking', 'Quiet preference'] }
        ];
        // END MOCK LOGIC

        if (mockMatches.length > 0) {
            res.json({
                success: true,
                message: 'Roommate matches found.',
                matches: mockMatches
            });
        } else {
            res.json({
                success: true,
                message: 'No suitable roommates found at this time.',
                matches: []
            });
        }

    } catch (error) {
        console.error('Error matching roommates:', error);
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
});

module.exports = router;