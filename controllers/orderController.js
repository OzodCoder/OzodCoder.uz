const Order = require('../models/Order');
const Client = require('../models/Client');
const logActivity = require('../middleware/logActivity');

const SERVICE_LABELS = {
  'website': 'Veb-sayt yaratish',
  'telegram-bot': 'Telegram bot',
  'landing': 'Landing page',
  'crm': 'CRM tizimi',
  'instagram-smm': 'Instagram SMM',
  'target-ads': 'Target reklama',
  'content-planning': 'Kontent rejalashtirish',
  'branding': 'Brending',
  'starter-package': "Starter paket",
  'business-package': "Business paket",
  'premium-package': "Premium paket",
  'other': 'Boshqa',
};

const BUDGET_LABELS = {
  '<1m': "1 mln so'mgacha", '1-3m': "1-3 mln so'm", '3-7m': "3-7 mln so'm",
  '7-15m': "7-15 mln so'm", '15m+': "15 mln so'mdan ko'p", 'discuss': 'Muhokama qilamiz',
};

const STATUS_LABELS = {
  new: 'Yangi', in_progress: 'Jarayonda', done: 'Bajarildi', cancelled: 'Bekor qilindi',
};

// ─── Public: yangi buyurtma ───
exports.create = async (req, res) => {
  try {
    const { name, phone, service, budget, message } = req.body || {};

    if (!name || !phone || !service) {
      return res.status(400).json({ error: 'Ism, telefon va xizmat turi kiritilishi shart' });
    }
    if (String(name).trim().length < 2) {
      return res.status(400).json({ error: "Ism juda qisqa" });
    }
    const phoneClean = String(phone).replace(/[\s\-()]/g, '');
    if (!/^(\+?998)?\d{9}$/.test(phoneClean)) {
      return res.status(400).json({ error: "Telefon raqam noto'g'ri (+998901234567)" });
    }
    if (!SERVICE_LABELS[service]) {
      return res.status(400).json({ error: "Xizmat turi noto'g'ri" });
    }

    const order = await Order.create({
      name: String(name).trim(),
      phone: phoneClean,
      service,
      budget: budget || 'discuss',
      message: message ? String(message).trim() : '',
    });

    // Client bazasini yangilash (upsert)
    try {
      await Client.findOneAndUpdate(
        { phone: phoneClean },
        {
          $setOnInsert: { phone: phoneClean, name: String(name).trim() },
          $inc: { totalOrders: 1 },
          $set: { lastOrderAt: new Date() },
        },
        { upsert: true, new: true }
      );
    } catch (e) { console.error('Client upsert xato:', e.message); }

    // Telegram'ga xabar
    sendTelegramNotification(order).catch(e => console.error('TG xato:', e.message));

    res.status(201).json({
      success: true,
      message: "Buyurtmangiz qabul qilindi! Tez orada bog'lanamiz.",
    });
  } catch (err) {
    console.error('Order create xato:', err);
    res.status(500).json({ error: 'Server xatosi' });
  }
};

// ─── Admin: ro'yxat ───
exports.list = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search) {
      const re = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: re }, { phone: re }, { message: re }];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);

    res.json({
      orders,
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    console.error('Order list xato:', err);
    res.status(500).json({ error: 'Server xatosi' });
  }
};

// ─── Admin: bitta ko'rish ───
exports.getOne = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Buyurtma topilmadi' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

// ─── Admin: status o'zgartirish ───
exports.updateStatus = async (req, res) => {
  try {
    const { status, adminNotes, estimatedRevenue } = req.body;
    const update = {};
    if (status) {
      if (!['new', 'in_progress', 'done', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: "Status noto'g'ri" });
      }
      update.status = status;
    }
    if (adminNotes !== undefined) update.adminNotes = String(adminNotes);
    if (estimatedRevenue !== undefined) update.estimatedRevenue = Number(estimatedRevenue) || 0;

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ error: 'Buyurtma topilmadi' });

    await logActivity(req, 'order.update', 'Order', order._id, `Status: ${order.status}`);
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

// ─── Admin: o'chirish ───
exports.remove = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ error: 'Buyurtma topilmadi' });
    await logActivity(req, 'order.delete', 'Order', req.params.id, `${order.name} - ${order.phone}`);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

// ─── Admin: CSV export ───
exports.exportCsv = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    const header = ['Sana', 'Ism', 'Telefon', 'Xizmat', 'Byudjet', 'Status', 'Xabar', 'Admin izoh', 'Daromad (mln)'];
    const rows = orders.map(o => [
      new Date(o.createdAt).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' }),
      o.name,
      o.phone,
      SERVICE_LABELS[o.service] || o.service,
      BUDGET_LABELS[o.budget] || o.budget,
      STATUS_LABELS[o.status] || o.status,
      (o.message || '').replace(/[\r\n]+/g, ' '),
      (o.adminNotes || '').replace(/[\r\n]+/g, ' '),
      o.estimatedRevenue || 0,
    ]);

    const csv = [header, ...rows]
      .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="orders-${Date.now()}.csv"`);
    res.send('\uFEFF' + csv); // BOM for Excel UTF-8
  } catch (err) {
    res.status(500).json({ error: 'Export xatosi' });
  }
};

// ─── Helpers ───
function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function sendTelegramNotification(order) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const text =
    `🆕 <b>Yangi buyurtma — OzodCoder.uz</b>\n\n` +
    `👤 <b>Ism:</b> ${esc(order.name)}\n` +
    `📞 <b>Telefon:</b> <code>${esc(order.phone)}</code>\n` +
    `🛠 <b>Xizmat:</b> ${esc(SERVICE_LABELS[order.service] || order.service)}\n` +
    `💰 <b>Byudjet:</b> ${esc(BUDGET_LABELS[order.budget] || order.budget)}\n` +
    (order.message ? `💬 <b>Xabar:</b>\n${esc(order.message)}\n` : '') +
    `\n🆔 <code>${order._id}</code>\n` +
    `🕒 ${new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}`;

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
}
function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

exports.SERVICE_LABELS = SERVICE_LABELS;
exports.BUDGET_LABELS = BUDGET_LABELS;
exports.STATUS_LABELS = STATUS_LABELS;
