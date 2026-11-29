const router = require('express').Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const { protect, allowRoles } = require('../middleware/auth');
const { asyncHandler, makeOrderId } = require('../utils');

// Student checkout: transaction ensures all stock deductions and order creation succeed together.
router.post('/', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  let created;
  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ student: req.user._id }).session(session);
      if (!cart?.items.length) { const e = new Error('Your cart is empty'); e.status = 400; throw e; }
      const snapshots = [];
      let subtotal = 0;
      for (const item of cart.items) {
        const product = await Product.findOne({ _id: item.product, isActive: true }).session(session);
        const variant = product?.variants[item.variantIndex];
        if (!product || !variant) { const e = new Error('A cart product or variant is no longer available'); e.status = 409; throw e; }
        const updated = await Product.findOneAndUpdate({ _id: product._id, isActive: true, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } }, { new: true, session });
        if (!updated) { const e = new Error(`Insufficient stock for ${product.name}`); e.status = 409; throw e; }
        const lineTotal = variant.price * item.quantity; subtotal += lineTotal;
        snapshots.push({ product: product._id, productName: product.name, variantLabel: variant.label, unitPrice: variant.price, quantity: item.quantity, lineTotal });
      }
      [created] = await Order.create([{ orderId: makeOrderId(), student: req.user._id, studentName: req.user.name, studentUSN: req.user.usn || '', items: snapshots, subtotal, total: subtotal, paymentMethod: req.body.paymentMethod === 'Online Payment' ? 'Online Payment' : 'Cash on Collection', status: 'Pending', statusHistory: [{ status: 'Pending', changedBy: req.user._id, note: 'Order placed' }] }], { session });
      cart.items = []; await cart.save({ session });
    });
  } finally { await session.endSession(); }
  res.status(201).json({ message: 'Order placed successfully', order: created });
}));
router.get('/mine', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const orders = await Order.find({ student: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
}));
router.get('/mine/:orderId', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId, student: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ order });
}));
router.patch('/mine/:orderId/cancel', protect, allowRoles('student'), asyncHandler(async (req, res) => {
  const session = await mongoose.startSession(); let order;
  try { await session.withTransaction(async () => {
    order = await Order.findOne({ orderId: req.params.orderId, student: req.user._id }).session(session);
    if (!order) { const e = new Error('Order not found'); e.status = 404; throw e; }
    if (!['Pending', 'Confirmed'].includes(order.status)) { const e = new Error('Order can only be cancelled before processing begins'); e.status = 409; throw e; }
    if (!order.stockRestored) {
      for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }, { session });
      order.stockRestored = true;
    }
    order.status = 'Cancelled'; order.statusHistory.push({ status: 'Cancelled', changedBy: req.user._id, note: 'Cancelled by student' }); await order.save({ session });
  }); } finally { await session.endSession(); }
  res.json({ message: 'Order cancelled; stock returned to inventory', order });
}));

// Admin queue is oldest first. Cancelled orders are excluded by default.
router.get('/', protect, allowRoles('admin'), asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) filter.$or = [{ orderId: { $regex: req.query.q, $options: 'i' } }, { studentUSN: { $regex: req.query.q, $options: 'i' } }];
  if (req.query.queue === 'true' && !req.query.status) filter.status = { $in: ['Pending', 'Confirmed', 'Processing'] };
  const orders = await Order.find(filter).sort({ createdAt: 1, _id: 1 }).populate('student', 'name email usn');
  res.json({ orders, count: orders.length, ordering: 'FIFO: oldest createdAt first' });
}));
router.get('/:orderId', protect, allowRoles('admin'), asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId }).populate('student', 'name email usn phone');
  if (!order) return res.status(404).json({ message: 'Order not found' }); res.json({ order });
}));
router.patch('/:orderId/status', protect, allowRoles('admin'), asyncHandler(async (req, res) => {
  const allowed = { Pending: ['Confirmed'], Confirmed: ['Processing'], Processing: ['Ready'], Ready: ['Delivered'] };
  const { status } = req.body;
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!allowed[order.status]?.includes(status)) return res.status(409).json({ message: `Invalid status transition from ${order.status} to ${status}` });
  if (status === 'Processing') {
    const older = await Order.findOne({ status: { $in: ['Pending', 'Confirmed', 'Processing'] }, $or: [{ createdAt: { $lt: order.createdAt } }, { createdAt: order.createdAt, _id: { $lt: order._id } }] }).sort({ createdAt: 1, _id: 1 });
    if (older) return res.status(409).json({ message: 'FIFO rule: process older active orders first', blockingOrderId: older.orderId });
  }
  order.status = status; order.statusHistory.push({ status, changedBy: req.user._id, note: `Status updated by admin` }); await order.save();
  if (status === 'Ready') await Notification.create({ student: order.student, order: order._id, type: 'ORDER_READY', message: `Your UniMart order ${order.orderId} is ready for collection.` });
  else await Notification.create({ student: order.student, order: order._id, type: 'ORDER_STATUS', message: `Your UniMart order ${order.orderId} is now ${status}.` });
  res.json({ message: `Order status updated to ${status}`, order });
}));
module.exports = router;
