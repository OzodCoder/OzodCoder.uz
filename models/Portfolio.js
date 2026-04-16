const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  tag: { type: String, default: '' }, // "Veb-sayt", "Telegram bot"
  imageUrl: { type: String, default: '' }, // tashqi URL (Imgur, Cloudinary)
  initials: { type: String, default: '', maxlength: 4 }, // rasmsiz holatda
  gradient: { type: String, default: 'linear-gradient(135deg, #4f7dff, #7c5cff)' },
  metric: { type: String, default: '' }, // "+2000 foydalanuvchi"
  duration: { type: String, default: '' }, // "2 oy"
  link: { type: String, default: '' },
  visible: { type: Boolean, default: true, index: true },
  order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
