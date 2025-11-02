// models/Product.js
const mongoose = require('mongoose');

// Define the embedded schema here
const productAreaSchema = new mongoose.Schema({
    id: { type: String, required: true, default: 'default_area_id' },
    area: { type: [String], default: [] }
}, { _id: false });


const productSchema = new mongoose.Schema({
    // --- Custom Primary Key Configuration ---
    // 1. We change the _id type to String.
    _id: {
        type: String,
        required: true,
        // The value will be set in the pre('validate') hook below
    },

    // --- Core Identifying Fields ---
    // These fields are now required to construct the custom _id.
    code: { 
        type: String, 
        required: true, 
        unique: true, 
        index: true 
    },
    
    // ** NEW/REQUIRED FIELD **
    location: { 
        type: String, 
        required: true, 
        index: true 
    },

    enabled: { type: Boolean, default: true, index: true },
    
    // --- Main Data Fields ---
    name: { type: String, required: true },
    teName: { type: String, required: true },
    unit: { type: String, required: true },
    unitPrice: { type: String, default: null },
    weight: { type: String, default: null }, // Removed the location field here as it's now top-level
    category: { type: String, default: "All", index: true },
    images: { type: [String], default: [] },
    
    productArea: { 
        type: productAreaSchema, 
        default: null 
    },
    
}, { 
    timestamps: true,
    collection: 'products',
    id: false // Prevents Mongoose from creating the default virtual 'id' getter
});

// --- Mongoose Pre-Save/Validate Hook ---
// We use a 'pre-validate' hook to generate the custom _id before saving the document.



module.exports = mongoose.model('Product', productSchema, 'products');