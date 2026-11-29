const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../utils');
const tokenFor = user => jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, usn, phone } = req.body;
  if (!name || !email || !password || !usn) return res.status(400).json({ message: 'name, email, password and USN are required' });
  if (String(password).length < 6) return res.status(400).json({ message: 'Password must contain at least 6 characters' });
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12), usn, phone, role: 'student' });
  res.status(201).json({ token: tokenFor(user), user: { id: user.id, name: user.name, email: user.email, usn: user.usn, role: user.role } });
}));
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: tokenFor(user), user: { id: user.id, name: user.name, email: user.email, usn: user.usn, role: user.role } });
}));
router.get('/me', protect, (req, res) => res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, usn: req.user.usn, role: req.user.role } }));
module.exports = router;
