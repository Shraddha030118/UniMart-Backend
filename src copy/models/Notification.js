const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  type: { type: String, enum: ['ORDER_READY', 'ORDER_STATUS'], default: 'ORDER_STATUS' },
  message: { type: String, required: true },
  readAt: Date
}, { timestamps: true });
module.exports = mongoose.model('Notification', notificationSchema);
