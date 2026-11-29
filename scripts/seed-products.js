require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Product = require('../src/models/Product');
const products = require('./seed-products.json');
(async () => {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in backend/.env first');
  await mongoose.connect(process.env.MONGODB_URI);
  let added = 0;
  for (const p of products) {
    const exists = await Product.findOne({ name: p.name });
    if (!exists) { await Product.create(p); added++; }
  }
  console.log(`Catalog seed complete: ${added} new products added; existing products left unchanged.`);
  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });
