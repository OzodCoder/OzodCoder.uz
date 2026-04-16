const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  adminEmail: { type: String, required: true },
  action: { type: String, required: true }, // "order.update", "post.delete"
  targetType: { type: String, default: '' }, // "Order", "Post"
  targetId: { type: String, default: '' },
  details: { type: String, default: '' },
}, { timestamps: true });

activitySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
