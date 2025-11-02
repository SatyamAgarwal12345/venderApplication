// models/Order.js
const mongoose = require('mongoose');

// =========================================================
// 1. EMBEDDED SCHEMAS (Must be defined first)
// =========================================================

// 1. Embedded Order Item Schema
const orderItemSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    
    // Denormalized product data (only necessary fields for the order record)
    product: {
        name: { type: String },
        code: { type: String },
    },
    
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, default: 0.0 },
    
}, { _id: false }); // Prevents Mongoose from creating an _id for every item in the array


// 2. Embedded Customer/User Schema (for 'customer' and 'createdBy')
const userEmbeddedSchema = new mongoose.Schema({
    code: { type: String }, 
    name: { type: String },
    phone: { type: String },
    userType: { type: String, enum: ['executive', 'godown', 'admin', 'user', 'kirana'] },
}, { _id: false }); 


// =========================================================
// 2. MAIN ORDER SCHEMA (Uses the embedded schemas above)
// =========================================================

const orderSchema = new mongoose.Schema({
    // Link to the main Customer document
    customerId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Customer',
        required: true, 
        index: true 
    },
    
    customer: { 
        type: userEmbeddedSchema, 
        default: null 
    },
    
    // Array of OrderItem sub-documents
    items: { 
        type: [orderItemSchema], 
        required: true,
        default: []
    },
    
    totalAmount: { 
        type: Number, 
        required: true 
    },
    
    status: { 
        type: String, 
        enum: ['Pending', 'Synced'],
        required: true, 
        default: 'Pending',
        index: true
    },
    
    orderType: { 
        type: String, 
        enum: ['godown', 'shop', 'all'],
        required: true, 
        default: 'godown', 
        index: true 
    },
    
    notes: { 
        type: String, 
        default: null 
    },
    
    createdBy: { 
        type: userEmbeddedSchema, 
        required: true,
        // We use dot notation to index nested fields for efficient queries
        // Note: This requires the schema definition to be compiled correctly
        // The index will primarily be added via Mongoose's index creation step.
    },
    
    // Separate indexing for nested phone field used in querying
    'createdBy.phone': { type: String, index: true, select: false },
    
    // The main createdAt field for sorting and pagination
    createdAt: { type: Date, default: Date.now, index: { order: -1 } }
    
}, { 
    timestamps: true, 
    collection: 'orders' 
});

module.exports = mongoose.model('Order', orderSchema, 'orders');