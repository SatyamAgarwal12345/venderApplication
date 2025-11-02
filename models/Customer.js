// models/Customer.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define the UserType enum values based on your Dart enum
const userTypes = ['executive', 'godown', 'admin', 'user', 'kirana'];

const customerSchema = new Schema({
    
    // --- 1. CUSTOM PRIMARY KEY CONFIGURATION ---
    _id: {
        type: String,
        required: true,
        // The value will be set from 'phone' in the pre-save hook below.
    },
    
    // --- Core Identifying Fields ---
    
    // The phone field is still needed for incoming data and validation.
    // NOTE: Since _id is now the phone, the 'unique: true' index on phone 
    // is redundant but remains safe.
    phone: { 
        type: String, 
        required: true, 
        unique: true, 
        index: true 
    },
    
    code: { 
        type: String, 
        default: '', 
    },
    
    // Key for filtering and sorting
    enabled: { 
        type: Boolean, 
        default: true, 
        index: true 
    },
    
    name: { 
        type: String, 
        required: true, 
        index: true 
    },
    
    userType: { 
        type: String, 
        enum: userTypes, 
        required: true, 
        default: 'user', 
        index: true 
    },

    // --- Optional/Utility Fields (Unchanged) ---
    teluguName: { type: String, default: null },
    email: { type: String, default: null },
    area: { type: String, default: null },
    imageUrl: { type: String, default: null },
    fcmToken: { type: String, default: null },
    deviceId: { type: String, default: null, index: true }, 
    
    // --- Feature Flags (Booleans) ---
    showPrice: { type: Boolean, default: false },
    placeOrder: { type: Boolean, default: false },
    specialPrice: { type: Boolean, default: false },
    
}, { 
    timestamps: true,
    collection: 'customers',
    id: false // Crucial: Tells Mongoose not to create the default virtual 'id'
});

// --- 2. PRE-SAVE HOOK ---
// This middleware runs before validation and saving. It ensures that the 
// document's primary key (_id) is always set to the value of the phone field.
customerSchema.pre('save', function(next) {
    if (this.isNew || this.isModified('phone')) {
        this._id = this.phone;
    }
    next();
});

// This hook handles cases where we use findByIdAndUpdate/findOneAndUpdate
customerSchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    // Check if the update operation modifies the phone field
    if (update.phone) {
        // If phone is being modified, ensure _id is also updated.
        this.set('_id', update.phone);
    }
    next();
});

module.exports = mongoose.model('Customer', customerSchema, 'customers');