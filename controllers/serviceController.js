const Service = require('../models/Service');
const logActivity = require('../middleware/logActivity');

function slugify(str) {
  return String(str).toLowerCase().trim()
    .replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}

exports.listPublic = async (req, res) => {
  try {
    const services = await Service.find({ active: true }).sort({ category: 1, order: 1, createdAt: 1 });
    res.json({ services });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.list = async (req, res) => {
  try {
    const services = await Service.find().sort({ category: 1, order: 1, createdAt: 1 });
    res.json({ services });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, category, price, icon, active, order } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Sarlavha, tavsif va kategoriya shart' });
    }
    if (!['it', 'smm', 'package', 'other'].includes(category)) {
      return res.status(400).json({ error: "Kategoriya noto'g'ri" });
    }

    let slug = slugify(title);
    let exists = await Service.findOne({ slug });
    if (exists) slug += '-' + Date.now().toString(36);

    const service = await Service.create({
      title: String(title).trim(),
      slug,
      description: String(description).trim(),
      category,
      price: price || '',
      icon: icon || '',
      active: active !== false,
      order: Number(order) || 0,
    });
    await logActivity(req, 'service.create', 'Service', service._id, service.title);
    res.status(201).json({ success: true, service });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server xatosi' });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, description, category, price, icon, active, order } = req.body;
    const update = {};
    if (title) update.title = String(title).trim();
    if (description) update.description = String(description).trim();
    if (category && ['it','smm','package','other'].includes(category)) update.category = category;
    if (price !== undefined) update.price = String(price);
    if (icon !== undefined) update.icon = String(icon);
    if (active !== undefined) update.active = !!active;
    if (order !== undefined) update.order = Number(order) || 0;

    const service = await Service.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!service) return res.status(404).json({ error: 'Xizmat topilmadi' });
    await logActivity(req, 'service.update', 'Service', service._id, service.title);
    res.json({ success: true, service });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.remove = async (req, res) => {
  try {
    const s = await Service.findByIdAndDelete(req.params.id);
    if (!s) return res.status(404).json({ error: 'Xizmat topilmadi' });
    await logActivity(req, 'service.delete', 'Service', req.params.id, s.title);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};
