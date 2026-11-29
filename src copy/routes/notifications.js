const router = require('express').Router();
const Notification = require('../models/Notification');
const { asyncHandler } = require('../utils');
router.get('/', asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ student: req.user._id }).sort({ createdAt: -1 }).limit(50).populate('order', 'orderId status');
  res.json({ notifications, unreadCount: notifications.filter(n => !n.readAt).length });
}));
router.patch('/:id/read', asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, student: req.user._id, readAt: null }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) return res.status(404).json({ message: 'Unread notification not found' });
  res.json({ notification });
}));
router.patch('/read-all', asyncHandler(async (req, res) => {
  await Notification.updateMany({ student: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ message: 'All notifications marked as read' });
}));
module.exports = router;
