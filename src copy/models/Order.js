const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  studentName: String,
  studentUSN: String,
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, productName: String, variantLabel: String, unitPrice: Number, quantity: Number, lineTotal: Number }],
  subtotal: { type: Number, required: true },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['Cash on Collection', 'Online Payment'], default: 'Cash on Collection' },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Processing', 'Ready', 'Delivered', 'Cancelled'], default: 'Pending', index: true },
  createdAt: { type: Date, default: Date.now, index: true },
  statusHistory: [{ status: String, changedAt: { type: Date, default: Date.now }, changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, note: String }],
  stockRestored: { type: Boolean, default: false }
}, { timestamps: true });
orderSchema.index({ createdAt: 1, _id: 1 });
orderSchema.index({ studentUSN: 1, createdAt: -1 });
module.exports = mongoose.model('Order', orderSchema);
