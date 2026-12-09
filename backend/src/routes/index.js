import express from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { register, login, logout, me } from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/validation.middleware.js';
import sectorRoutes from './sectors.route.js'
import siteRoutes from './site.route.js'

const router = express.Router();

router.get('/health', getHealth);
router.get('/', (req,res) => {
    res.json("hello")
})
router.post('/register', register)
router.post('/login', login)
router.post('/logout', verifyToken, logout)
router.get('/me', verifyToken, me)

//part sectors
router.use(sectorRoutes)

//part sites
router.use(siteRoutes)


export default router;
