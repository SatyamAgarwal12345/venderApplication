// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

// ** You will replace the username and password in the connection string. **
// The provided string: mongodb+srv://shivam:Shivam@123@cluster0.1n1koqj.mongodb.net/?appName=Cluster0
// Is likely malformed or needs escaping. A common format is:
// mongodb+srv://<username>:<password>@<cluster-url>/<dbname>?retryWrites=true&w=majority
const MONGODB_URI = 'mongodb+srv://shivam:Shivam%40123@cluster0.1n1koqj.mongodb.net/your_app_db?appName=Cluster0'; // ** Please fix the password if it contains special characters and use dotenv for security! **

const app = express();
app.use(express.json()); // Middleware to parse JSON request bodies

// --- MongoDB Connection ---
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully!'))
  .catch((err) => console.error('MongoDB connection error:', err));

// --- Import Routes (Will be created next) ---
const customerRoutes = require('./routes/customerRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const configRoutes = require('./routes/configRoutes');

// --- Use Routes ---
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/config', configRoutes);

// --- Basic Root Route ---
app.get('/', (req, res) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});