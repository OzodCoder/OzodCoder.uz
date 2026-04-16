const Portfolio = require('../models/Portfolio');
const logActivity = require('../middleware/logActivity');

exports.listPublic = async (req, res) => {
  try {
    const items = await Portfolio.find({ visible: true }).sort({ order: 1, createdAt: -1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.list = async (req, res) => {
  try {
    const items = await Portfolio.find().sort({ order: 1, createdAt: -1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, tag, imageUrl, initials, gradient, metric, duration, link, visible, order } = req.body;
    if (!title || !description) return res.status(400).json({ error: 'Sarlavha va tavsif shart' });

    const item = await Portfolio.create({
      title: String(title).trim(),
      description: String(description).trim(),
      tag: tag || '',
      imageUrl: imageUrl || '',
      initials: initials || title.slice(0, 2).toUpperCase(),
      gradient: gradient || 'linear-gradient(135deg, #4f7dff, #7c5cff)',
      metric: metric || '',
      duration: duration || '',
      link: link || '',
      visible: visible !== false,
      order: Number(order) || 0,
    });
    await logActivity(req, 'portfolio.create', 'Portfolio', item._id, item.title);
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server xatosi' });
  }
};

exports.update = async (req, res) => {
  try {
    const update = {};
    ['title','description','tag','imageUrl','initials','gradient','metric','duration','link'].forEach(k => {
      if (req.body[k] !== undefined) update[k] = String(req.body[k]);
    });
    if (req.body.visible !== undefined) update.visible = !!req.body.visible;
    if (req.body.order !== undefined) update.order = Number(req.body.order) || 0;

    const item = await Portfolio.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!item) return res.status(404).json({ error: 'Loyiha topilmadi' });
    await logActivity(req, 'portfolio.update', 'Portfolio', item._id, item.title);
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.remove = async (req, res) => {
  try {
    const item = await Portfolio.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Loyiha topilmadi' });
    await logActivity(req, 'portfolio.delete', 'Portfolio', req.params.id, item.title);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};
