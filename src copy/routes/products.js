const router = require('express').Router();
const Product = require('../models/Product');
const { asyncHandler } = require('../utils');
router.get('/', asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.q) filter.name = { $regex: String(req.query.q), $options: 'i' };
  res.json({ products: await Product.find(filter).sort({ name: 1 }) });
}));
router.get('/:id', asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isActive: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ product });
}));
module.exports = router;
