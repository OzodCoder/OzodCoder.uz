const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, index: true },
  service: {
    type: String,
    required: true,
    enum: [
      'website','telegram-bot','landing','crm',
      'instagram-smm','target-ads','content-planning','branding',
      'starter-package','business-package','premium-package',
      'other',
    ],
  },
  budget: {
    type: String,
    enum: ['<1m','1-3m','3-7m','7-15m','15m+','discuss'],
    default: 'discuss',
  },
  message: { type: String, trim: true, maxlength: 2000, default: '' },
  status: {
    type: String,
    enum: ['new','in_progress','done','cancelled'],
    default: 'new',
    index: true,
  },
  adminNotes: { type: String, default: '' },
  estimatedRevenue: { type: Number, default: 0 }, // mln so'm
}, { timestamps: true });

orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
