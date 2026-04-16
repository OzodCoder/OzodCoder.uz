const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  category: { type: String, required: true, enum: ['it', 'smm', 'package', 'other'], index: true },
  price: { type: String, default: '' }, // misol: "2 500 000 so'mdan"
  icon: { type: String, default: '' },
  active: { type: Boolean, default: true, index: true },
  order: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
