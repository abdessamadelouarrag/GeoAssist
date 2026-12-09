import { getSectors } from "../controllers/sector.controller.js";
import express from "express"
import { verifyToken } from "../middlewares/validation.middleware.js";
import { authorizeRole } from "../middlewares/role.middleware.js";

const route = express.Router()

route.get("/sectors", verifyToken, getSectors)

export default route
