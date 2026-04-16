const Activity = require('../models/Activity');

module.exports = async function logActivity(req, action, targetType = '', targetId = '', details = '') {
  try {
    await Activity.create({
      adminEmail: req.admin?.email || 'system',
      action,
      targetType,
      targetId: String(targetId || ''),
      details,
    });
  } catch (err) {
    console.error('Activity log xato:', err.message);
  }
};
