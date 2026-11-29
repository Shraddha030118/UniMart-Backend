require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const app = require('./app');
const PORT = process.env.PORT || 5000;
async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
  await connectDB();
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const existing = await User.findOne({ email });
    if (!existing) await User.create({ name: process.env.ADMIN_NAME || 'UniMart Admin', email,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: 'admin' });
    else if (existing.role !== 'admin') console.warn('ADMIN_EMAIL already belongs to a non-admin user; choose a different admin email.');
  }
  app.listen(PORT, () => console.log(`UniMart API listening at http://localhost:${PORT}`));
}
start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
