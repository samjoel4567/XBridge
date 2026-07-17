import express from 'express';
import { handleChat } from '../controllers/chatController.mjs';

const router = express.Router();

router.post('/', handleChat);

export default router;
