const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  qr_id: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true   // Crucial for fast scanning
  },
  product_name: { type: String, required: true },
  manufacturer: String,
  batch_number: String,
  price: Number,
  manufacture_date: { type: Date, default: Date.now },
  description: String,
});

module.exports = mongoose.model('Product', ProductSchema);