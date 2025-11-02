// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// --- 1. POST /api/orders ---
// Implements: DatabaseService.createOrder(Order order)
router.post('/', async (req, res) => {
    try {
        const newOrder = new Order(req.body);
        const savedOrder = await newOrder.save();
        
        // Return the MongoDB _id as the new documentId (Firebase docRef.id)
        res.status(201).json({ id: savedOrder._id, message: 'Order created successfully' }); 
    } catch (e) {
        console.error('Error creating order:', e);
        // Handle validation errors (e.g., missing required fields)
        res.status(500).json({ message: 'Error creating order', error: e.message });
    }
});

// --- 2. GET /api/orders/executive ---
// Implements: DatabaseService.getAllOrdersByExecutiveType() with pagination
// Query Params: userType, userNumber, lastDocId (cursor for pagination)
router.get('/executive', async (req, res) => {
    const { userType, userNumber, lastDocId } = req.query;
    const pageSize = 20; // Define a default page size

    let query = {};
    
    // --- 1. Build the Query based on userType (Firebase .where() logic) ---
    if (userType === 'kirana') {
        // orderType is Not Equal To "godown"
        query.orderType = { $ne: 'godown' };
    } else if (userType === 'godown') {
        // orderType is Not Equal To "shop"
        query.orderType = { $ne: 'shop' };
    } else if (userType === 'user' && userNumber) {
        // order created by a specific user: where("createdBy.phone", isEqualTo: userNumber)
        query['createdBy.phone'] = userNumber;
    } else {
        // Fallback or error if userType is missing/invalid for this endpoint
        return res.status(400).json({ message: 'Invalid or missing userType/userNumber parameters.' });
    }
    
    try {
        let mongooseQuery = Order.find(query)
            .sort({ createdAt: -1 }) // descending order by date
            .limit(pageSize);

        // --- 2. Handle Cursor-Based Pagination (startAfterDocument equivalent) ---
        if (lastDocId) {
            // Find the createdAt date of the last document received by the client
            const lastDoc = await Order.findById(lastDocId).select('createdAt');

            if (lastDoc) {
                // Find documents where createdAt is strictly less than the last document's date
                // This ensures we start after the last item, maintaining order
                mongooseQuery = mongooseQuery.where('createdAt').lt(lastDoc.createdAt);
            }
        }

        const orders = await mongooseQuery.exec();
        
        // Determine the next 'lastDocId' for the client to request the next page
        const newLastDocId = orders.length > 0 ? orders[orders.length - 1]._id : null;

        res.json({
            orders: orders,
            lastDocId: newLastDocId, // Pass this back to the client for the next request
            pageSize: pageSize,
        });
    } catch (e) {
        console.error('Error getting executive orders:', e);
        res.status(500).json({ message: 'Error fetching orders', error: e.message });
    }
});

module.exports = router;