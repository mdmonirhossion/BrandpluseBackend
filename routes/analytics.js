import express from 'express';
import Analytics from '../models/Analytics.js';
import Brand from '../models/Brand.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

const generateMockAnalytics = (brandId, days = 7) => {
  const data = [];
  const sources = ['twitter', 'facebook', 'instagram', 'news'];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const positive = Math.floor(Math.random() * 300) + 50;
    const negative = Math.floor(Math.random() * 100) + 10;
    const neutral = Math.floor(Math.random() * 200) + 50;
    data.push({
      brandId,
      date,
      mentions: { total: positive + negative + neutral, positive, negative, neutral },
      sentiment: { score: (positive - negative) / (positive + negative + neutral), label: positive > negative ? 'positive' : neutral > positive ? 'neutral' : 'negative' },
      reach: Math.floor(Math.random() * 50000) + 10000,
      engagement: { likes: Math.floor(Math.random() * 5000), comments: Math.floor(Math.random() * 1000), shares: Math.floor(Math.random() * 500) },
      sources: { twitter: Math.floor(Math.random() * 200), facebook: Math.floor(Math.random() * 150), instagram: Math.floor(Math.random() * 100), news: Math.floor(Math.random() * 50), other: Math.floor(Math.random() * 50) }
    });
  }
  return data;
};

router.get('/overview', verifyToken, async (req, res, next) => {
  try {
    const brands = await Brand.find({ userId: req.user.uid, status: 'active' });
    const brandIds = brands.map(b => b._id);
    const { period = '7d' } = req.query;
    let startDate = new Date();
    if (period === '24h') startDate.setHours(startDate.getHours() - 24);
    else if (period === '7d') startDate.setDate(startDate.getDate() - 7);
    else if (period === '30d') startDate.setDate(startDate.getDate() - 30);
    else startDate.setDate(startDate.getDate() - 90);
    let analytics = await Analytics.find({ brandId: { $in: brandIds }, date: { $gte: startDate } }).sort({ date: -1 });
    if (!analytics.length) {
      const mockData = generateMockAnalytics(brands[0]?._id || 'mock', 7);
      return res.json({ analytics: mockData, summary: { totalMentions: mockData.reduce((s, d) => s + d.mentions.total, 0), avgSentiment: 0.72, totalReach: mockData.reduce((s, d) => s + d.reach, 0) }, period });
    }
    const summary = {
      totalMentions: analytics.reduce((s, d) => s + d.mentions.total, 0),
      avgSentiment: analytics.length ? analytics.reduce((s, d) => s + d.sentiment.score, 0) / analytics.length : 0,
      totalReach: analytics.reduce((s, d) => s + d.reach, 0)
    };
    res.json({ analytics, summary, period });
  } catch (error) {
    next(error);
  }
});

router.get('/brand/:brandId', verifyToken, async (req, res, next) => {
  try {
    const brand = await Brand.findOne({ _id: req.params.brandId, userId: req.user.uid });
    if (!brand) return res.status(404).json({ message: 'Brand not found' });
    const { period = '7d' } = req.query;
    let startDate = new Date();
    if (period === '24h') startDate.setHours(startDate.getHours() - 24);
    else if (period === '7d') startDate.setDate(startDate.getDate() - 7);
    else if (period === '30d') startDate.setDate(startDate.getDate() - 30);
    else startDate.setDate(startDate.getDate() - 90);
    let analytics = await Analytics.find({ brandId: brand._id, date: { $gte: startDate } }).sort({ date: -1 });
    if (!analytics.length) {
      const mockData = generateMockAnalytics(brand._id, period === '30d' ? 30 : period === '90d' ? 90 : 7);
      return res.json({ analytics: mockData, brand });
    }
    res.json({ analytics, brand });
  } catch (error) {
    next(error);
  }
});

export default router;