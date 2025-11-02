// routes/configRoutes.js
const express = require('express');
const router = express.Router();

// Import the necessary Mongoose Models
const PaymentMode = require('../models/PaymentMode');
const BusinessConfig = require('../models/BusinessConfig');

// --- GET /api/config/payment-modes ---
// Implements: DatabaseService.getPaymentModes()
router.get('/payment-modes', async (req, res) => {
    try {
        // Query equivalent to: .where('enabled', isEqualTo: true).get()
        const paymentModes = await PaymentMode.find({ enabled: true });

        res.json(paymentModes);
    } catch (e) {
        console.error('Error getting payment modes:', e);
        res.status(500).json({ message: 'Error fetching payment modes' });
    }
});

// --- GET /api/config/business-info ---
// Implements: DatabaseService.getBusinessInfo()
router.get('/business-info', async (req, res) => {
    try {
        // Since Firebase used doc('1'), we fetch the first (and likely only) document.
        const businessInfo = await BusinessConfig.findOne({}); 
        
        if (!businessInfo) {
            // Return 404 if the configuration document doesn't exist
            return res.status(404).json({ message: 'Business configuration not found' });
        }
        
        // MongoDB uses '_id' as the document ID, matching Firebase's doc.id
        res.json(businessInfo);
    } catch (e) {
        console.error('Error getting business info:', e);
        res.status(500).json({ message: 'Error fetching business info' });
    }
});

router.get('/payment-modes', async (req, res) => {
    try {
        // Query equivalent to: .where('enabled', isEqualTo: true).get()
        const paymentModes = await PaymentMode.find({ enabled: true });

        res.json(paymentModes);
    } catch (e) {
        console.error('Error getting payment modes:', e);
        res.status(500).json({ message: 'Error fetching payment modes' });
    }
});

module.exports = router;