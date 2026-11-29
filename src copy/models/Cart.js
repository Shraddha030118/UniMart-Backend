const mongoose = require('mongoose');
const cartSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, variantIndex: { type: Number, min: 0, default: 0 }, quantity: { type: Number, min: 1, required: true } }]
}, { timestamps: true });
module.exports = mongoose.model('Cart', cartSchema);
