const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true, trim: true, index: true },
  name: { type: String, required: true, trim: true },
  notes: { type: String, default: '' },
  totalOrders: { type: Number, default: 0 },
  lastOrderAt: { type: Date },
  tags: [{ type: String }], // "VIP", "doimiy"
}, { timestamps: true });

module.exports = mongoose.model('Client', clientSchema);
