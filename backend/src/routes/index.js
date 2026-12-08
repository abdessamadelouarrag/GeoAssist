import express from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { register, login, logout } from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/validation.middleware.js';

const router = express.Router();

router.get('/health', getHealth);
router.get('/', (req,res) => {
    res.json("hello")
})
router.post('/register', register)
router.post('/login', login)
router.post('/logout', verifyToken, logout)

export default router;
