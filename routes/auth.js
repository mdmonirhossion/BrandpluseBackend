import express from 'express';
import User from '../models/User.js';
import { verifyToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', verifyToken, async (req, res, next) => {
  try {
    let user = await User.findOne({ uid: req.user.uid });

    if (!user) {
      user = await User.create({
        uid: req.user.uid,
        email: req.user.email,
        displayName: req.user.email.split('@')[0]
      });
    } else {
      user.lastLogin = new Date();
      await user.save();
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

router.put('/me', verifyToken, async (req, res, next) => {
  try {
    const { displayName, photoURL, preferences } = req.body;

    let user = await User.findOne({ uid: req.user.uid });

    if (!user) {
      user = await User.create({
        uid: req.user.uid,
        email: req.user.email,
        displayName: displayName || req.user.email.split('@')[0],
        photoURL,
        preferences
      });
    } else {
      if (displayName) user.displayName = displayName;
      if (photoURL) user.photoURL = photoURL;
      if (preferences) user.preferences = { ...user.preferences.toObject(), ...preferences };
      await user.save();
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

router.get('/users', verifyToken, async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 }).limit(50);
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.post('/sync', optionalAuth, async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    let user = await User.findOne({ uid: req.user.uid });

    if (!user) {
      user = await User.create({
        uid: req.user.uid,
        email: req.user.email,
        displayName: req.user.email.split('@')[0]
      });
    }

    res.json({ user, message: 'User synced successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;