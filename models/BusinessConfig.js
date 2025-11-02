// models/BusinessConfig.js
const mongoose = require('mongoose');

const businessConfigSchema = new mongoose.Schema({
    // Since Firebase uses doc('1'), we can enforce a specific or single document
    // MongoDB automatically uses _id. If you need the ID '1', you can manually set 
    // it on creation, but for simple config retrieval, we just find the first one.

    whatsappNumber: { 
        type: String, 
        default: '',
        required: true // Assuming a number must be present
    },
    businessName: { 
        type: String, 
        default: 'Your Business', // Matches the fallback 'Your Business'
        required: true
    },
    requiredVersion: { 
        type: Number, // Corresponds to Dart's 'int'
        required: true 
    },
    // The toMap() method doesn't include the 'id', which is good practice.
    // MongoDB will automatically handle the creation and updating of the
    // timestamps (createdAt, updatedAt) if you keep { timestamps: true }.
}, { timestamps: true });

// Using the third argument ('business_config') ensures the collection name is correct
module.exports = mongoose.model('BusinessConfig', businessConfigSchema, 'business_config');