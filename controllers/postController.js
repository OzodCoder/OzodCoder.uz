const Post = require('../models/Post');
const logActivity = require('../middleware/logActivity');

function slugify(str) {
  return String(str).toLowerCase().trim()
    .replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

exports.listPublic = async (req, res) => {
  try {
    const posts = await Post.find({ published: true })
      .select('-content')
      .sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.getBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug, published: true });
    if (!post) return res.status(404).json({ error: 'Maqola topilmadi' });
    post.views += 1;
    await post.save();
    res.json({ post });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.list = async (req, res) => {
  try {
    const posts = await Post.find().select('-content').sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Maqola topilmadi' });
    res.json({ post });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, content, excerpt, category, seoTags, published } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Sarlavha va matn shart' });

    let slug = slugify(title);
    if (await Post.findOne({ slug })) slug += '-' + Date.now().toString(36);

    const post = await Post.create({
      title: String(title).trim(),
      slug,
      content: String(content),
      excerpt: excerpt ? String(excerpt).trim() : String(content).slice(0, 200),
      category: category || 'IT',
      seoTags: Array.isArray(seoTags) ? seoTags.map(String) : [],
      published: published !== false,
    });
    await logActivity(req, 'post.create', 'Post', post._id, post.title);
    res.status(201).json({ success: true, post });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server xatosi' });
  }
};

exports.update = async (req, res) => {
  try {
    const update = {};
    ['title','content','excerpt','category'].forEach(k => {
      if (req.body[k] !== undefined) update[k] = String(req.body[k]);
    });
    if (Array.isArray(req.body.seoTags)) update.seoTags = req.body.seoTags.map(String);
    if (req.body.published !== undefined) update.published = !!req.body.published;
    if (update.title) {
      const newSlug = slugify(update.title);
      const exists = await Post.findOne({ slug: newSlug, _id: { $ne: req.params.id } });
      update.slug = exists ? newSlug + '-' + Date.now().toString(36) : newSlug;
    }

    const post = await Post.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!post) return res.status(404).json({ error: 'Maqola topilmadi' });
    await logActivity(req, 'post.update', 'Post', post._id, post.title);
    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.togglePublished = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Maqola topilmadi' });
    post.published = !post.published;
    await post.save();
    await logActivity(req, 'post.toggle', 'Post', post._id, post.published ? 'published' : 'hidden');
    res.json({ success: true, post });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.remove = async (req, res) => {
  try {
    const p = await Post.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ error: 'Maqola topilmadi' });
    await logActivity(req, 'post.delete', 'Post', req.params.id, p.title);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};
