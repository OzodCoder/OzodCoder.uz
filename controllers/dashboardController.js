const Order = require('../models/Order');
const Client = require('../models/Client');
const Post = require('../models/Post');
const Portfolio = require('../models/Portfolio');
const Activity = require('../models/Activity');

exports.stats = async (req, res) => {
  try {
    const [
      total, newCount, inProgress, done, cancelled,
      clientsCount, postsCount, portfolioCount,
      revenueAgg,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'new' }),
      Order.countDocuments({ status: 'in_progress' }),
      Order.countDocuments({ status: 'done' }),
      Order.countDocuments({ status: 'cancelled' }),
      Client.countDocuments(),
      Post.countDocuments(),
      Portfolio.countDocuments(),
      Order.aggregate([
        { $match: { status: 'done' } },
        { $group: { _id: null, total: { $sum: '$estimatedRevenue' } } },
      ]),
    ]);

    // Oxirgi 30 kun bo'yicha buyurtmalar (kun kesimida)
    const since = new Date();
    since.setDate(since.getDate() - 29);
    since.setHours(0, 0, 0, 0);

    const dailyAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Tashkent' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 30 kunlik to'liq massiv (bo'sh kunlar uchun 0)
    const dailyMap = Object.fromEntries(dailyAgg.map(d => [d._id, d.count]));
    const dailyData = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      dailyData.push({ date: key, count: dailyMap[key] || 0 });
    }

    // Xizmat bo'yicha taqsimot
    const byService = await Order.aggregate([
      { $group: { _id: '$service', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Oxirgi faollik
    const recentActivity = await Activity.find().sort({ createdAt: -1 }).limit(10);

    res.json({
      orders: { total, new: newCount, inProgress, done, cancelled },
      clients: clientsCount,
      posts: postsCount,
      portfolio: portfolioCount,
      revenue: revenueAgg[0]?.total || 0, // mln so'm
      daily: dailyData,
      byService,
      recentActivity,
    });
  } catch (err) {
    console.error('Stats xato:', err);
    res.status(500).json({ error: 'Server xatosi' });
  }
};
