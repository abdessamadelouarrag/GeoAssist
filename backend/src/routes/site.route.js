import { verifyToken } from "../middlewares/validation.middleware.js";
import { createSite, getMySites, updateSite } from "../controllers/site.controller.js";
import { authorizeRole } from "../middlewares/role.middleware.js";

import express from "express"

const route = express.Router()

route.post("/newSites", verifyToken, authorizeRole("client"), createSite)
route.get("/mySites", verifyToken, authorizeRole('client'), getMySites)
route.patch("/updateSite/:id", verifyToken, authorizeRole('client'), updateSite)

export default route