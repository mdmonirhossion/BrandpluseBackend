import express from 'express';
import { upload, uploadImage } from '../controllers/uploadController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/image', verifyToken, upload.single('image'), uploadImage);

export default router;
