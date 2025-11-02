// routes/configRoutes.js (combining payment modes and business info here)
const express = require('express');
const router = express.Router();
const PaymentMode = require('../models/PaymentMode');
const BusinessConfig = require('../models/BusinessConfig');

router.post('/payment-modes', async (req, res) => {
    try {
        const newMode = await PaymentMode.create(req.body);

        res.status(201).json({ 
            message: 'Payment mode created successfully', 
            mode: newMode 
        });
    } catch (e) {
        console.error('Error creating payment mode:', e);
        // Handle unique key (name) violation (Error code 11000)
        if (e.code === 11000) {
            return res.status(409).json({ message: 'A payment mode with this name already exists.', error: e.message });
        }
        res.status(500).json({ message: 'Error creating payment mode', error: e.message });
    }
});

// GET /api/config/payment-modes - Implements getPaymentModes()
router.get('/payment-modes', async (req, res) => {
    try {
        const paymentModes = await PaymentMode.find({ enabled: true });
        res.json(paymentModes);
    } catch (e) {
        console.error('Error getting payment modes:', e);
        res.status(500).json({ message: 'Error fetching payment modes' });
    }
});

// GET /api/config/business-info - Implements getBusinessInfo()
// Assumes config is stored in a single document, perhaps with _id: '1' or simply the first document.
router.get('/business-info', async (req, res) => {
    try {
        // Fetch the first document, as Firebase was getting doc('1')
        const businessInfo = await BusinessConfig.findOne({}); 
        
        if (!businessInfo) {
            return res.status(404).json({ message: 'Business configuration not found' });
        }
        res.json(businessInfo);
    } catch (e) {
        console.error('Error getting business info:', e);
        res.status(500).json({ message: 'Error fetching business info' });
    }
});

router.post('/business-info', async (req, res) => {
    // ... (Your findOneAndUpdate logic here) ...
    const configData = req.body;
    const filter = { __v: { $gte: 0 } }; 
    const update = {
        $set: configData,
        $setOnInsert: {
            whatsappNumber: configData.whatsappNumber,
            businessName: configData.businessName,
            requiredVersion: configData.requiredVersion
        }
    };
    
    try {
        const config = await BusinessConfig.findOneAndUpdate(
            filter, 
            update,
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );
        res.status(201).json({ message: 'Business config set successfully', config: config });
    } catch (e) {
        console.error('Error setting business info:', e);
        res.status(500).json({ message: 'Error setting business info', error: e.message });
    }
});


module.exports = router;