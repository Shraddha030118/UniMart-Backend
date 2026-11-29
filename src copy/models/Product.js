const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, default: 'General' },
  description: String,
  image: String,
  variants: [{ label: { type: String, required: true }, price: { type: Number, required: true, min: 0 } }],
  stock: { type: Number, required: true, min: 0, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
productSchema.index({ name: 'text', category: 'text' });
module.exports = mongoose.model('Product', productSchema);
