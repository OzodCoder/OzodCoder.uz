const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  excerpt: { type: String, trim: true, maxlength: 300, default: '' },
  content: { type: String, required: true },
  category: { type: String, default: 'IT', trim: true },
  seoTags: [{ type: String, trim: true }],
  published: { type: Boolean, default: true, index: true },
  views: { type: Number, default: 0 },
}, { timestamps: true });

postSchema.index({ published: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
