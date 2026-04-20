import express from 'express';
import Brand from '../models/Brand.js';
import Analytics from '../models/Analytics.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res, next) => {
  try {
    const { status, industry, search, page = 1, limit = 10 } = req.query;
    const query = { userId: req.user.uid };

    if (status) query.status = status;
    if (industry) query.industry = industry;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const brands = await Brand.find(query)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Brand.countDocuments(query);

    res.json({
      brands,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', verifyToken, async (req, res, next) => {
  try {
    const brand = await Brand.findOne({ _id: req.params.id, userId: req.user.uid });

    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    res.json({ brand });
  } catch (error) {
    next(error);
  }
});

router.post('/', verifyToken, async (req, res, next) => {
  try {
    const { name, description, website, logo, industry, keywords, alertThreshold, notifications } = req.body;

    const existingBrand = await Brand.findOne({ userId: req.user.uid, name });
    if (existingBrand) {
      return res.status(400).json({ message: 'Brand with this name already exists' });
    }

    const brand = await Brand.create({
      userId: req.user.uid,
      name,
      description,
      website,
      logo,
      industry,
      keywords: keywords || [],
      alertThreshold,
      notifications
    });

    res.status(201).json({ brand, message: 'Brand created successfully' });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    const brand = await Brand.findOne({ _id: req.params.id, userId: req.user.uid });

    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    const allowedUpdates = ['name', 'description', 'website', 'logo', 'industry', 'keywords', 'status', 'alertThreshold', 'notifications'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        brand[field] = req.body[field];
      }
    });

    await brand.save();

    res.json({ brand, message: 'Brand updated successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    const brand = await Brand.findOneAndDelete({ _id: req.params.id, userId: req.user.uid });

    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    await Analytics.deleteMany({ brandId: brand._id });

    res.json({ message: 'Brand deleted successfully' });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/analytics', verifyToken, async (req, res, next) => {
  try {
    const brand = await Brand.findOne({ _id: req.params.id, userId: req.user.uid });

    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    const { period = '7d' } = req.query;
    let startDate = new Date();

    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const analytics = await Analytics.find({
      brandId: brand._id,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    res.json({ analytics, brand });
  } catch (error) {
    next(error);
  }
});

export default router;