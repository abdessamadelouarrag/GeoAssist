import express from 'express';
import { getHealth } from '../controllers/health.controller.js';

const router = express.Router();

router.get('/health', getHealth);
router.get('/', (req, res) => res.json('hello'));

export default router;
