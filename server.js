require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Product = require('./models/Product');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allows Flutter to talk to this backend
app.use(express.json());

// Root route for Vercel health check
app.get('/', (req, res) => {
  res.send('QR Code Backend is running!');
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// --- API ROUTES ---

// 1. Verify a Product (The Scanner Route)
app.post('/api/verify', async (req, res) => {
  const { qr_id } = req.body; // Expecting { "qr_id": "PROD-123" }

  if (!qr_id) {
    return res.status(400).json({ valid: false, message: "No QR Code provided" });
  }

  try {
    const product = await Product.findOne({ qr_id: qr_id });

    if (product) {
      // Product found = Authentic
      return res.json({
        valid: true,
        message: "Product Authenticated Successfully",
        product: product
      });
    } else {
      // Product not found = Fake
      return res.json({
        valid: false,
        message: "⚠️ WARNING: Product code not found in database. This item may be fake.",
        product: null
      });
    }
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
});

// 2. Get All Products (For Admin Dashboard if needed)
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);

  const os = require('os');
  const networkInterfaces = os.networkInterfaces();
  const getLocalExternalIp = () => [].concat(...Object.values(networkInterfaces))
    .filter(details => details.family === 'IPv4' && !details.internal)
    .pop()?.address;

  console.log(`📱 For your Flutter connection, use IP: ${getLocalExternalIp()}`);
});