import express from "express"
import { verifyToken } from "../middlewares/validation.middleware.js"
import { authorizeRole } from "../middlewares/role.middleware.js"
import { createIntervention, getIntervention, getInterventionById } from "../controllers/intervention.controller.js"

const route = express.Router()

route.post("/newIntervention", verifyToken, authorizeRole('client'), createIntervention)
route.get("/interventions", verifyToken, getIntervention)
route.get("/interventions/:id", verifyToken, getInterventionById)

export default route