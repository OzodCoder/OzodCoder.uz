require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');

const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const Admin = require('./models/Admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '200kb' }));
app.set('trust proxy', 1);

// ─── API ROUTES ───
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Health
app.get('/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// ─── STATIC ───
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1h',
  etag: true,
}));

// Admin panel
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// SPA fallback (frontend)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── ERROR HANDLER ───
app.use((err, req, res, next) => {
  console.error('Unhandled:', err);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Server xatosi' });
});

// ─── BOOT ───
async function autoSeedAdmin() {
  try {
    const email = (process.env.ADMIN_EMAIL || 'admin@ozodcoder.uz').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'Admin123!';
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await Admin.findOneAndUpdate(
      { email },
      { $set: { passwordHash }, $setOnInsert: { email, name: 'Admin' } },
      { upsert: true, new: true }
    );
    console.log(`✅ Admin tayyor: ${result.email}`);
  } catch (err) {
    console.error('❌ Admin seed xato:', err.message);
  }
}

async function start() {
  try {
    if (!process.env.MONGO_URI) {
      console.error('❌ MONGO_URI o\'rnatilmagan (.env faylni tekshiring)');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB ulandi');

    await autoSeedAdmin();

    app.listen(PORT, () => {
      console.log(`🚀 OzodCoder.uz server: http://localhost:${PORT}`);
      console.log(`🔐 Admin panel: http://localhost:${PORT}/admin`);
      if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
        console.warn("⚠️  Telegram sozlanmagan - buyurtmalar faqat DB'ga saqlanadi");
      }
    });
  } catch (err) {
    console.error('❌ Server start xato:', err);
    process.exit(1);
  }
}

start();
