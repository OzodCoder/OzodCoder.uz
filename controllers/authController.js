const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const logActivity = require('../middleware/logActivity');

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email va parol kiritilishi shart' });
    }

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    if (!admin) return res.status(401).json({ error: "Email yoki parol noto'g'ri" });

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) return res.status(401).json({ error: "Email yoki parol noto'g'ri" });

    admin.lastLogin = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, email: admin.email, name: admin.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    await logActivity({ admin: { email: admin.email } }, 'admin.login', 'Admin', admin._id);

    res.json({
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name },
    });
  } catch (err) {
    console.error('Login xato:', err);
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.me = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-passwordHash');
    if (!admin) return res.status(404).json({ error: 'Admin topilmadi' });
    res.json({ admin });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: "Yangi parol kamida 6 ta belgi" });
    }
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ error: 'Admin topilmadi' });

    const ok = await bcrypt.compare(oldPassword || '', admin.passwordHash);
    if (!ok) return res.status(401).json({ error: "Eski parol noto'g'ri" });

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();

    await logActivity(req, 'admin.password_change', 'Admin', admin._id);
    res.json({ success: true, message: "Parol yangilandi" });
  } catch (err) {
    res.status(500).json({ error: 'Server xatosi' });
  }
};
