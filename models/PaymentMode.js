// models/PaymentMode.js
const mongoose = require('mongoose');

const paymentModeSchema = new mongoose.Schema({
    // 'name' is the primary identifier for the payment mode (e.g., 'Cash', 'UPI')
    // and should be unique across the collection.
    name: { 
        type: String, 
        required: true, 
        unique: true 
    },
    
    // Key for filtering in DatabaseService.getPaymentModes()
    enabled: { 
        type: Boolean, 
        default: true, // Matches your Dart default
        index: true 
    },
    
    // Corresponds to Dart's double?
    chargePercentage: { 
        type: Number, 
        default: 0.0 // Matches your Dart default
    }
    
    // createdAt and updatedAt are handled automatically by { timestamps: true }
    
}, { 
    timestamps: true, // Automatically manages createdAt and updatedAt
    collection: 'payment_modes' // Ensures the collection name is correct
});

module.exports = mongoose.model('PaymentMode', paymentModeSchema, 'payment_modes');