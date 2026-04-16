const Client = require('../models/Client');
const Order = require('../models/Order');
const logActivity = require('../middleware/logActivity');

exports.list = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search) {
      const re = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: re }, { phone: re }];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [clients, total] = await Promise.all([
      Client.find(filter).sort({ lastOrderAt: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      Client.countDocuments(filter),
    ]);
    res.json({ clients, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.getOne = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ error: 'Mijoz topilmadi' });
    const orders = await Order.find({ phone: client.phone }).sort({ createdAt: -1 });
    res.json({ client, orders });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.update = async (req, res) => {
  try {
    const { notes, tags, name } = req.body;
    const update = {};
    if (notes !== undefined) update.notes = String(notes);
    if (Array.isArray(tags)) update.tags = tags.map(String);
    if (name) update.name = String(name).trim();

    const client = await Client.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!client) return res.status(404).json({ error: 'Mijoz topilmadi' });
    await logActivity(req, 'client.update', 'Client', client._id);
    res.json({ success: true, client });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.remove = async (req, res) => {
  try {
    const c = await Client.findByIdAndDelete(req.params.id);
    if (!c) return res.status(404).json({ error: 'Mijoz topilmadi' });
    await logActivity(req, 'client.delete', 'Client', req.params.id, c.name);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};
