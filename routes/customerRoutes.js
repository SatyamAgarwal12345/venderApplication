// routes/customerRoutes.js
const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer'); // Import the Customer Mongoose model



router.post('/', async (req, res) => {
    try {
        const customerData = req.body;
        
        // --- FIX: Manually set _id to phone BEFORE Mongoose validation runs ---
        if (!customerData.phone) {
            return res.status(400).json({ message: 'Phone number (required for ID) is missing.' });
        }
        // Set the _id explicitly to pass the validation check
        customerData._id = customerData.phone;
        
        const newCustomer = await Customer.create(customerData);

        res.status(201).json({ 
            message: 'Customer created successfully', 
            id: newCustomer._id,
            customer: newCustomer 
        });
    } catch (e) {
        console.error('Error creating customer:', e);
        // Handle unique key (phone/id) violation
        if (e.code === 11000) {
            return res.status(409).json({ message: 'A customer with this phone number already exists.', error: e.message });
        }
        res.status(500).json({ message: 'Error creating customer', error: e.message });
    }
});

// --- 1. GET /api/customers ---
// Implements: DatabaseService.getCustomers()
// Fetches all enabled 'user' type customers, sorted by name.
router.get('/', async (req, res) => {
    try {
        // Mongoose equivalent to: 
        // .where('userType', isEqualTo: 'user')
        // .where('enabled', isEqualTo: true)
        // .orderBy('name')
        const customers = await Customer.find({
            enabled: true,
        }) // 1 for ascending order (A to Z)

        res.json(customers);
    } catch (e) {
        console.error('Error fetching customers:', e);
        // Standard error response
        res.status(500).json({ message: 'Error fetching customer list', error: e.message });
    }
});

// --- 2. GET /api/customers/phone/:number ---
// Implements: DatabaseService.getCustomerByPhone(String number)
// Fetches a single enabled customer by their phone number.
router.get('/phone/:number', async (req, res) => {
    try {
        const phoneNumber = req.params.number;

        // Mongoose equivalent to: 
        // .where("phone", isEqualTo: number)
        // .where("enabled", isEqualTo: true)
        const customer = await Customer.findOne({
            phone: phoneNumber,
            enabled: true,
        });

        if (!customer) {
            return res.status(404).json({ message: `Customer with phone ${phoneNumber} not found or disabled` });
        }

        res.json(customer);
    } catch (e) {
        console.error('Error getting customer by phone:', e);
        res.status(500).json({ message: 'Error fetching customer details', error: e.message });
    }
});

// --- 3. PUT /api/customers/update ---
// Implements: DatabaseService.updateCustomer(Customer customer)
// Updates a customer found by their phone number.
router.put('/update', async (req, res) => {
    const customerData = req.body;
    
    if (!customerData.phone) {
        return res.status(400).json({ message: 'Phone number is required for customer update.' });
    }

    try {
        // Mongoose equivalent to finding document by phone and updating it
        const result = await Customer.findOneAndUpdate(
            { phone: customerData.phone },
            customerData, // The body contains the updated data
            { new: true, runValidators: true } // 'new: true' returns the updated document
        );

        if (!result) {
            return res.status(404).json({ message: `Customer with phone ${customerData.phone} not found.` });
        }

        res.json({ message: 'Customer updated successfully', customer: result });
    } catch (e) {
        console.error('Error updating customer:', e);
        // Mongoose validation errors (e.g., unique constraint violation) are handled here
        res.status(500).json({ message: 'Error updating customer', error: e.message });
    }
});

module.exports = router;