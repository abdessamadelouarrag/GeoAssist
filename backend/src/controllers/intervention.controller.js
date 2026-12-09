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

export async function getIntervention(req, res, next){
    try{
        const {status, sector} = req.query
        const filter = {}

        if(req.user.role === "client"){
            filter.client = req.user._id
        }else if(req.user.role === "technicien"){
            filter.technician = req.user._id
        }else{
            return res.status(403).json({
                message_error : "Acces Interdit !"
            })
        }

        const allowedStatuses = ["a_prendre_en_charge", "affectee", "en_cours", "terminee"]

        if(status !== undefined){
            if(!allowedStatuses.includes(status)){
                return res.status(400).json({
                    message_error : "Statut invalide"
                })
            }
            filter.status = status
        }

        if(sector !== undefined){
            if(!mongoose.isObjectIdOrHexString(sector)){
                return res.status(400).json({
                    message_error : "ID secteur invalide"
                })
            }
            filter.sector = sector
        }

        const interventions = await Intervention.find(filter).populate("site", "name address").populate("sector", "code label isActive").sort({createdAt: -1})

        return res.status(200).json({
            interventions
        })
    }catch(error){
        next(error)
    }
}
