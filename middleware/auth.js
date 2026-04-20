import admin from '../config/firebase.js';

const DEMO_MODE = process.env.DEMO_MODE === 'true' || !process.env.FIREBASE_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY.length < 100;

export const verifyToken = async (req, res, next) => {
  if (DEMO_MODE) {
    req.user = { uid: 'demo-user', email: 'demo@example.com', emailVerified: true };
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = { uid: decodedToken.uid, email: decodedToken.email, emailVerified: decodedToken.email_verified };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const optionalAuth = async (req, res, next) => {
  if (DEMO_MODE) {
    req.user = { uid: 'demo-user', email: 'demo@example.com' };
    return next();
  }
  next();
};