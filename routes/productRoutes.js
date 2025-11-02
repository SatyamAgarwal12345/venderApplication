// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product'); // Import the Product Mongoose model

// --- 1. POST /api/products ---
// PURPOSE: Create a new Product document (uses pre-save hook for _id generation: location_code).
router.post('/', async (req, res) => {
    try {
        const productData = req.body;
        
        // Validation check for the fields needed for the composite ID
        if (!productData.code || !productData.location) {
            return res.status(400).json({ message: 'Product code and location are required for creation.' });
        }
        
        // Manually calculate and assign the composite _id before creation
        productData._id = `${productData.location}_${productData.code}`.toLowerCase();

        // Mongoose handles validation and saves the document
        const newProduct = await Product.create(productData);

        res.status(201).json({ 
            message: 'Product created successfully', 
            id: newProduct._id,
            product: newProduct 
        });
    } catch (e) {
        console.error('Error creating product:', e);
        // Handle unique key (code/id) violation
        if (e.code === 11000) {
            return res.status(409).json({ message: 'A product with this code/ID already exists.', error: e.message });
        }
        res.status(500).json({ message: 'Error creating product', error: e.message });
    }
});

// --- 1. GET /api/products ---
// Implements: DatabaseService.getProducts() (Fetches all products)
router.get('/', async (req, res) => {
    try {
        // Fetch all products (equivalent to stream snapshots without filtering)
        const products = await Product.find({}); 
        res.json(products);
    } catch (e) {
        console.error('Error fetching products:', e);
        res.status(500).json({ message: 'Error fetching products list', error: e.message });
    }
});

// --- 2. GET /api/products/code/:code ---
// Implements: DatabaseService.getProductByCode(String code)
// Fetches a single enabled product by its unique code.
router.get('/code/:code', async (req, res) => {
    try {
        const productCode = req.params.code;

        // Mongoose equivalent to: .where('code', isEqualTo: code).where('enabled', isEqualTo: true)
        const product = await Product.findOne({
            code: productCode,
            enabled: true,
        });

        if (!product) {
            return res.status(404).json({ message: `Product with code ${productCode} not found or disabled` });
        }

        res.json(product);
    } catch (e) {
        console.error('Error getting product by code:', e);
        res.status(500).json({ message: 'Error fetching product details', error: e.message });
    }
});

// --- 3. PUT /api/products/update ---
// Implements: DatabaseService.updateProduct(Product product)
// Updates a product found by its unique code.
// routes/productRoutes.js
// ... (imports and other routes remain the same)

// --- 3. PUT /api/products/update ---
router.put('/update', async (req, res) => {
    const productData = req.body;
    
    if (!productData.code || !productData.location) {
        return res.status(400).json({ message: 'Product code and location are required for update/insert.' });
    }

    // 1. Manually calculate and assign the custom _id for the upsert operation
    // The filter part is used to FIND the document, not define the upserted content.
    const filter = { code: productData.code };

    // 2. Define the new data, ensuring the composite _id is set IF the document is new
    const update = {
        ...productData,
        // $setOnInsert ensures that _id is only set if a NEW document is created
        $setOnInsert: {
            _id: `${productData.location}_${productData.code}`.toLowerCase(),
            createdAt: new Date(), // Manually set creation time for new docs
        },
        // $set ensures that all other fields (like unitPrice) are updated normally
        $set: productData,
        updatedAt: new Date() // Manually update the update time
    };

    try {
        const result = await Product.findOneAndUpdate(
            filter,
            update, // Use the update object with $setOnInsert
            { 
                new: true, 
                runValidators: true,
                upsert: true, 
                setDefaultsOnInsert: true // Important for ensuring defaults run
            } 
        );

        res.json({ message: 'Product inserted/updated successfully', product: result });
    } catch (e) {
        console.error('Error updating product:', e);
        // Handle unique key errors gracefully
        if (e.code === 11000) {
            return res.status(409).json({ message: 'Duplicate key error: Product with this code already exists.', error: e.message });
        }
        res.status(500).json({ message: 'Error updating product', error: e.message });
    }
});
router.post('/business-info', async (req, res) => {
    try {
        // Find the first document (filter {}) and update/insert req.body
        const config = await BusinessConfig.findOneAndUpdate(
            {}, 
            req.body,
            { 
                new: true, // Return the updated document
                upsert: true, // Create the document if it doesn't exist
                runValidators: true // Ensure validation runs on upsert
            }
        );

        res.status(201).json({ message: 'Business config set successfully', config: config });
    } catch (e) {
        console.error('Error setting business info:', e);
        res.status(500).json({ message: 'Error setting business info', error: e.message });
    }
});
module.exports = router;

module.exports = router;