const express = require('express');
const rateLimit = require('express-rate-limit');
const orderCtrl = require('../controllers/orderController');
const serviceCtrl = require('../controllers/serviceController');
const portfolioCtrl = require('../controllers/portfolioController');
const postCtrl = require('../controllers/postController');

const router = express.Router();

// Config
router.get('/config', (req, res) => {
  res.json({
    telegram: process.env.CONTACT_TELEGRAM || 'https://t.me/ozod_Zoirov',
    instagram: process.env.CONTACT_INSTAGRAM || 'https://instagram.com/ozodcoder.uz',
    whatsapp: process.env.CONTACT_WHATSAPP || '998901234567',
    phone: process.env.CONTACT_PHONE || '+998901234567',
  });
});

// Order (rate-limited)
const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: "Juda ko'p so'rov. 1 daqiqadan so'ng urinib ko'ring." },
  standardHeaders: true,
  legacyHeaders: false,
});
router.post('/order', orderLimiter, orderCtrl.create);

// Public: services, portfolio, posts
router.get('/services', serviceCtrl.listPublic);
router.get('/portfolio', portfolioCtrl.listPublic);
router.get('/posts', postCtrl.listPublic);
router.get('/posts/:slug', postCtrl.getBySlug);

module.exports = router;
