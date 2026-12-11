import express from "express"
import { verifyToken } from "../middlewares/validation.middleware.js"
import { authorizeRole } from "../middlewares/role.middleware.js"
import { createIntervention, getIntervention, getInterventionById, addNote, getNearbyInterventions, takeIntervention, changeStatus } from "../controllers/intervention.controller.js"
import { sectorStatistics } from "../controllers/statistics.controller.js"

const route = express.Router()

route.post("/newIntervention", verifyToken, authorizeRole('client'), createIntervention)
route.get("/interventions", verifyToken, getIntervention)
route.get("/interventions/nearby", verifyToken, authorizeRole("technicien"), getNearbyInterventions)
route.get("/interventions/:id", verifyToken, getInterventionById)
route.patch("/interventions/:id/prendre-en-charge", verifyToken, authorizeRole("technicien"), takeIntervention)
route.patch("/interventions/:id/statut", verifyToken, authorizeRole("technicien"), changeStatus)
route.post("/interventions/:id/notes", verifyToken, addNote)
route.get("/statistiques/secteurs", verifyToken, authorizeRole("client"), sectorStatistics)

export default route
