import express from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { register, login, logout, me, allUsers } from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/validation.middleware.js';
import sectorRoutes from './sectors.route.js'
import siteRoutes from './site.route.js'
import interventionRoutes from './intervention.route.js';
import technicianRoutes from "./technician.route.js"

const router = express.Router();

router.get('/health', getHealth);
router.get('/', (req,res) => {
    res.json("hello")
})
router.post('/register', register)
router.post('/login', login)
router.post('/logout', verifyToken, logout)
router.get('/me', verifyToken, me)
router.get('/allUsers', allUsers)
//part sectors
router.use(sectorRoutes)

//part sites
router.use(siteRoutes)

//part interventions
router.use(interventionRoutes)

//part technician
router.use(technicianRoutes)

export default router;
