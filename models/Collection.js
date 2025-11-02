// models/Collection.js
const mongoose = require('mongoose');

// Define the embedded schemas internally first (see block above)
const customerEmbeddedSchema = new mongoose.Schema({
    id: { type: String }, 
    code: { type: String },
    name: { type: String },
    phone: { type: String },
}, { _id: false }); 

const paymentModeEmbeddedSchema = new mongoose.Schema({
    name: { type: String },
}, { _id: false }); 

const collectionSchema = new mongoose.Schema({
    // --- Direct Mappings ---
    
    // Links to the main Customer document. Use ObjectId for Mongoose reference.
    customerId: { 
        type: String, 
        ref: 'Customer', // Reference to the main Customer collection
        required: true, 
        index: true 
    },
    
    amount: { 
        type: Number, // Corresponds to Dart's double
        required: true 
    },
    
    // Mapped from CollectionType enum: ['cash', 'other']
    type: { 
        type: String, 
        enum: ['cash', 'other'],
        required: true 
    },
    
    // Only for 'other' type - links to the PaymentMode document
    paymentModeId: { 
        type: String, // You might want to change this to ObjectId if you reference the PaymentMode collection
        default: null
    }, 
    
    referenceCode: { 
        type: String, 
        default: null 
    },
    notes: { 
        type: String, 
        default: null 
    },
    
    // Mapped from collectionDate (indexed for sorting in getCollections)
    collectionDate: { 
        type: Date, 
        default: Date.now, 
        index: { order: -1 } 
    },
    
    status: { 
        type: String, 
        default: 'Pending', // Matches Dart's default
        index: true
    },
    
    chargePercentage: { 
        type: Number, 
        default: 0.0 
    },
    chargeAmount: { 
        type: Number, 
        default: 0.0 
    },
    
    // --- Embedded Document Mappings ---
    
    // Denormalized Customer Info (optional in Dart, so not required here)
    customer: { 
        type: customerEmbeddedSchema, 
        default: null 
    },
    
    // Denormalized PaymentMode Info (optional in Dart, so not required here)
    paymentMode: { 
        type: paymentModeEmbeddedSchema, 
        default: null 
    },

    // CollectedBy is a required Customer object in Dart
    collectedBy: { 
        type: customerEmbeddedSchema, 
        required: true 
    }
    
    // createdAt and updatedAt are handled by the timestamps option below.
    // The Dart model requires them, and Mongoose handles them automatically.
    
}, { timestamps: true });

module.exports = mongoose.model('Collection', collectionSchema, 'collections');