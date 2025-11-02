// routes/collectionRoutes.js
const express = require('express');
const router = express.Router();
const Collection = require('../models/Collection');

// POST /api/collections - Implements createCollection()
router.post('/', async (req, res) => {
    try {
        const newCollection = new Collection(req.body);
        const savedCollection = await newCollection.save();
        res.status(201).json({ id: savedCollection._id, message: 'Collection created successfully' }); // Return MongoDB's _id
    } catch (e) {
        console.error('Error creating collection:', e);
        res.status(500).json({ message: 'Error creating collection' });
    }
});

// GET /api/collections - Implements getCollections()
router.get('/', async (req, res) => {
    try {
        const collections = await Collection.find({})
            .sort({ collectionDate: -1 }); // descending: -1
        
        res.json(collections);
    } catch (e) {
        console.error('Error getting collections:', e);
        res.status(500).json({ message: 'Error fetching collections' });
    }
});

module.exports = router;