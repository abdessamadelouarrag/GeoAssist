import { verifyToken } from "../middlewares/validation.middleware.js";
import { authorizeRole } from "../middlewares/role.middleware.js";
import { updatePosition, updateAvailability } from "../controllers/technician.controller.js"

import express from "express"

const route = express.Router()

route.patch("/techniciens/me/position", verifyToken, authorizeRole("technicien"), updatePosition)
route.patch("/techniciens/me/availability", verifyToken, authorizeRole("technicien"), updateAvailability)

export default route
