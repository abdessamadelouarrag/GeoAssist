import Intervention from "../models/Intervention.js";
import Site from "../models/Site.js"
import mongoose from "mongoose";

export async function createIntervention(req, res, next) {
    try {
        const { title, description, site } = req.body

        if (!title || !description || !site) {
            return res.status(400).json({
                message_error: "Obligation De Tout Les Champs !"
            })
        }

        if (!mongoose.isObjectIdOrHexString(site)) {
            return res.status(400).json({
                message_error: "Invalide Type ID !"
            })
        }
        const findSite = await Site.findById(site).populate("sector")

        if (!findSite) {
            return res.status(404).json({
                message_error: "Introvable Site !"
            })
        }

        if (findSite.client?.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message_error: "Acces interdit"
            })
        }

        if (!findSite.sector || !findSite.sector.isActive) {
            return res.status(400).json({
                message_error: "Sector InActive !"
            })
        }

        const newIntervention = await Intervention.create({
            title,
            description,
            site : findSite._id,
            client : req.user._id,
            sector : findSite.sector._id,
            location : findSite.location.toObject()
        }) 

        return res.status(201).json({
            newIntervention
        })

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message_error: "Donnees invalides"
            })
        }

        next(error)
    }
}
