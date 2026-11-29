const router = require('express').Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils');
const getCart = async student => {
  let cart = await Cart.findOne({ student }).populate('items.product');
  if (!cart) cart = await Cart.create({ student, items: [] });
  return cart;
};
const present = cart => {
  const items = cart.items.filter(i => i.product && i.product.isActive).map(i => {
    const variant = i.product.variants[i.variantIndex];
    const unitPrice = variant?.price ?? 0;
    return { productId: i.product.id, name: i.product.name, image: i.product.image, variantIndex: i.variantIndex,
      variantLabel: variant?.label, unitPrice, quantity: i.quantity, availableStock: i.product.stock, lineTotal: unitPrice * i.quantity };
  });
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  return { items, itemCount: items.reduce((n, i) => n + i.quantity, 0), subtotal, total: subtotal, currency: 'INR' };
};
router.get('/', asyncHandler(async (req, res) => res.json({ cart: present(await getCart(req.user._id)) })));
router.post('/items', asyncHandler(async (req, res) => {
  const { productId, variantIndex = 0, quantity = 1 } = req.body;
  if (!mongoose.isValidObjectId(productId) || !Number.isInteger(+quantity) || +quantity < 1 || !Number.isInteger(+variantIndex) || +variantIndex < 0)
    return res.status(400).json({ message: 'Valid productId, non-negative variantIndex and positive integer quantity are required' });
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product || !product.variants[variantIndex]) return res.status(404).json({ message: 'Product or selected variant not found' });
  const cart = await Cart.findOne({ student: req.user._id }) || new Cart({ student: req.user._id, items: [] });
  const existing = cart.items.find(i => String(i.product) === String(productId) && i.variantIndex === +variantIndex);
  const nextQty = (existing?.quantity || 0) + +quantity;
  if (product.stock < nextQty) return res.status(409).json({ message: 'Insufficient stock', availableStock: product.stock, alreadyInCart: existing?.quantity || 0 });
  if (existing) existing.quantity = nextQty; else cart.items.push({ product: productId, variantIndex: +variantIndex, quantity: +quantity });
  await cart.save();
  res.status(200).json({ message: 'Product added to cart', cart: present(await getCart(req.user._id)) });
}));
router.patch('/items/:productId/:variantIndex', asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: 'Quantity must be a positive integer; use DELETE to remove an item' });
  const cart = await Cart.findOne({ student: req.user._id });
  const item = cart?.items.find(i => String(i.product) === req.params.productId && i.variantIndex === Number(req.params.variantIndex));
  if (!item) return res.status(404).json({ message: 'Cart item not found' });
  const product = await Product.findById(item.product);
  if (!product || !product.isActive) return res.status(404).json({ message: 'Product is unavailable' });
  if (quantity > product.stock) return res.status(409).json({ message: 'Requested quantity exceeds available stock', availableStock: product.stock });
  item.quantity = quantity; await cart.save();
  res.json({ message: 'Cart quantity updated', cart: present(await getCart(req.user._id)) });
}));
router.delete('/items/:productId/:variantIndex', asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ student: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart is empty' });
  cart.items = cart.items.filter(i => !(String(i.product) === req.params.productId && i.variantIndex === Number(req.params.variantIndex)));
  await cart.save(); res.json({ message: 'Item removed', cart: present(await getCart(req.user._id)) });
}));
router.delete('/', asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ student: req.user._id }, { $set: { items: [] } }, { upsert: true });
  res.json({ message: 'Cart cleared', cart: { items: [], itemCount: 0, subtotal: 0, total: 0, currency: 'INR' } });
}));
module.exports = { router, getCart, present };
