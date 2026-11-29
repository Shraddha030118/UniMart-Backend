const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  usn: { type: String, uppercase: true, trim: true, sparse: true },
  phone: { type: String, trim: true }
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
