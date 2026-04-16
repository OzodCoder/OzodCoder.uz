const express = require('express');
const auth = require('../middleware/auth');

const authCtrl = require('../controllers/authController');
const orderCtrl = require('../controllers/orderController');
const dashCtrl = require('../controllers/dashboardController');
const clientCtrl = require('../controllers/clientController');
const serviceCtrl = require('../controllers/serviceController');
const portfolioCtrl = require('../controllers/portfolioController');
const postCtrl = require('../controllers/postController');
const Activity = require('../models/Activity');

const router = express.Router();

// ─── AUTH ───
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', auth, authCtrl.me);
router.post('/auth/change-password', auth, authCtrl.changePassword);

// ─── DASHBOARD ───
router.get('/dashboard/stats', auth, dashCtrl.stats);

// ─── ORDERS ───
router.get('/orders', auth, orderCtrl.list);
router.get('/orders/export', auth, orderCtrl.exportCsv);
router.get('/orders/:id', auth, orderCtrl.getOne);
router.patch('/orders/:id', auth, orderCtrl.updateStatus);
router.delete('/orders/:id', auth, orderCtrl.remove);

// ─── CLIENTS ───
router.get('/clients', auth, clientCtrl.list);
router.get('/clients/:id', auth, clientCtrl.getOne);
router.patch('/clients/:id', auth, clientCtrl.update);
router.delete('/clients/:id', auth, clientCtrl.remove);

// ─── SERVICES ───
router.get('/services', auth, serviceCtrl.list);
router.post('/services', auth, serviceCtrl.create);
router.patch('/services/:id', auth, serviceCtrl.update);
router.delete('/services/:id', auth, serviceCtrl.remove);

// ─── PORTFOLIO ───
router.get('/portfolio', auth, portfolioCtrl.list);
router.post('/portfolio', auth, portfolioCtrl.create);
router.patch('/portfolio/:id', auth, portfolioCtrl.update);
router.delete('/portfolio/:id', auth, portfolioCtrl.remove);

// ─── POSTS ───
router.get('/posts', auth, postCtrl.list);
router.get('/posts/:id', auth, postCtrl.getOne);
router.post('/posts', auth, postCtrl.create);
router.patch('/posts/:id', auth, postCtrl.update);
router.post('/posts/:id/toggle', auth, postCtrl.togglePublished);
router.delete('/posts/:id', auth, postCtrl.remove);

// ─── ACTIVITY LOG ───
router.get('/activity', auth, async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const activities = await Activity.find().sort({ createdAt: -1 }).limit(Number(limit));
    res.json({ activities });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
});

// ─── SYSTEM INFO ───
router.get('/system', auth, (req, res) => {
  res.json({
    telegramConfigured: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
    nodeVersion: process.version,
    uptime: Math.floor(process.uptime()),
  });
});

module.exports = router;
