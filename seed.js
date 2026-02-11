require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const dns = require('dns');
const os = require('os');

// Connect to DB
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fake_detection_db';

mongoose.connect(mongoURI)
  .then(() => console.log("✅ Seed Script Connected to DB"))
  .catch(err => console.error("❌ DB Connection Error:", err));

// Setup Folder for Images
const qrDir = path.join(__dirname, 'qrcodes');
if (!fs.existsSync(qrDir)) fs.mkdirSync(qrDir);

const sampleData = [
  { name: "Nike Air Jordan", manf: "Nike Inc", price: 15000 },
  { name: "Samsung S24 Ultra", manf: "Samsung", price: 120000 },
  { name: "Gucci Handbag", manf: "Gucci", price: 85000 },
  { name: "RayBan Aviator", manf: "Luxottica", price: 9000 },
  { name: "Adidas Ultraboost", manf: "Adidas", price: 18000 }
];

const seedDB = async () => {
  try {
    await Product.deleteMany({}); // Clear old data
    console.log("🗑️  Old data cleared.");

    for (let i = 0; i < 20; i++) {
      // Use a deterministic seed or just random index?
      // Random is fine for sample data.
      const item = sampleData[Math.floor(Math.random() * sampleData.length)];
      const uniqueId = `PROD-${1000 + i}`; // ID like PROD-1000

      const newProduct = new Product({
        qr_id: uniqueId,
        product_name: item.name,
        manufacturer: item.manf,
        batch_number: `BATCH-${Math.floor(Math.random() * 500)}`,
        price: item.price,
        description: "Genuine product verified by blockchain-style ledger."
      });

      await newProduct.save();

      // Create QR Image
      await QRCode.toFile(path.join(qrDir, `${uniqueId}.png`), uniqueId);
      console.log(`✅ Created: ${uniqueId} (${item.name})`);
    }

    console.log("\n🎉 DONE! Check the 'qrcodes' folder for images to scan.");
    process.exit();
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
};

seedDB();