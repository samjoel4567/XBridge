import express from 'express';
import { getProfile, updateProfile, analyzeProfile } from '../controllers/profileController.mjs';

const router = express.Router();

router.get('/', getProfile);
router.post('/', updateProfile);
router.post('/analyze', analyzeProfile);

export default router;
