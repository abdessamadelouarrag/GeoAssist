import Intervention from "../models/Intervention.js";
import Site from "../models/Site.js"
import Sector from "../models/Sector.js";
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
            site: findSite._id,
            client: req.user._id,
            sector: findSite.sector._id,
            location: findSite.location.toObject()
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

export async function getIntervention(req, res, next) {
    try {
        const { status, sector } = req.query
        const filter = {}

        if (req.user.role === "client") {
            filter.client = req.user._id
        } else if (req.user.role === "technicien") {
            filter.technician = req.user._id
        } else {
            return res.status(403).json({
                message_error: "Acces Interdit !"
            })
        }

        const allowedStatuses = ["a_prendre_en_charge", "affectee", "en_cours", "terminee"]

        if (status !== undefined) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message_error: "Statut invalide"
                })
            }
            filter.status = status
        }

        if (sector !== undefined) {
            if (!mongoose.isObjectIdOrHexString(sector)) {
                return res.status(400).json({
                    message_error: "ID secteur invalide"
                })
            }
            filter.sector = sector
        }

        const interventions = await Intervention.find(filter).populate("site", "name address").populate("sector", "code label isActive").sort({ createdAt: -1 })

        return res.status(200).json({
            interventions
        })
    } catch (error) {
        next(error)
    }
}

export async function getInterventionById(req, res, next) {
    try {
        const { id } = req.params

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message_error: "Invalide Form ID !"
            })
        }

        const findIntervention = await Intervention.findById(id)

        if (!findIntervention) {
            return res.status(404).json({
                message_error: "Aucune Intervention !"
            })
        }

        const userId = req.user._id.toString()

        const isOwner = req.user.role === "client" && findIntervention.client?.toString() === userId
        const isAssign = req.user.role === "technicien" && findIntervention.technician?.toString() === userId

        if (!isOwner && !isAssign) {
            return res.status(403).json({
                message_error: "Acces Interdit"
            })
        }
        if (req.query.view === "detail") {
            await findIntervention.populate([
                { path: "site", select: "name address" },
                { path: "sector", select: "code label" },
                { path: "technician history.actor notes.author", select: "name" }
            ])
        }

        return res.status(200).json({
            intervention: findIntervention
        })
    } catch (error) {
        next(error)
    }
}

export async function addNote(req, res, next) {
    try {
        const { id } = req.params
        if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message_error: "Identifiant invalide." })
        const text = typeof req.body?.text === "string" ? req.body.text.trim() : ""
        if (!text || text.length > 1000) return res.status(400).json({ message_error: "La note doit contenir entre 1 et 1 000 caractères." })

        const participant = req.user.role === "client" ? "client" : "technician"
        const result = await Intervention.updateOne(
            { _id: id, [participant]: req.user._id, status: { $ne: "terminee" } },
            { $push: { notes: { text, author: req.user._id, at: new Date() } } },
            { runValidators: true }
        )
        if (result.modifiedCount) return res.status(201).json({ message: "Note ajoutée." })

        const item = await Intervention.findById(id).select(participant)
        if (!item) return res.status(404).json({ message_error: "Signalement introuvable." })
        if (!item[participant]?.equals(req.user._id)) return res.status(403).json({ message_error: "Accès interdit." })
        return res.status(409).json({ message_error: "Cette intervention est terminée." })
    } catch (error) {
        next(error)
    }
}

async function checkSearchConditions(user, radiusKm) {
    if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 50) {
        return { status: 400, message: "Le rayon doit être compris entre 0.1 et 50 km." }
    }
    if (!user.isAvailable) return { status: 409, message: "Activez votre disponibilité." }
    if (!user.location) return { status: 409, message: "Choisissez votre position." }

    const active = await Intervention.exists({
        technician: user._id,
        status: { $in: ["affectee", "en_cours"] }
    })
    if (active) return { status: 409, message: "Vous avez déjà une intervention active." }
}

export async function getNearbyInterventions(req, res, next) {
    try {
        const radiusKm = Number(req.query.radiusKm)
        const problem = await checkSearchConditions(req.user, radiusKm)
        if (problem) return res.status(problem.status).json({ message_error: problem.message })
        const interventions = await Intervention.aggregate([
            {
                $geoNear: {
                    near: req.user.location,
                    key: "location",
                    spherical: true,
                    maxDistance: radiusKm * 1000,
                    distanceField: "distanceKm",
                    distanceMultiplier: 0.001,
                    query: {
                        status: "a_prendre_en_charge",
                        technician: null
                    }
                }
            },
            { $limit: 5 },{
                $lookup:{
                    from: Site.collection.name,
                    localField: "site",
                    foreignField: "_id",
                    as: "siteInfo"
                }
            },{
                $lookup:{
                    from: Sector.collection.name,
                    localField: "sector",
                    foreignField: "_id",
                    as: "sectorInfo"
                }
            },{
                $project:{
                    _id:1,
                    title:1,
                    distanceKm:1,
                    location:1,
                    siteName: {$arrayElemAt: ["$siteInfo.name", 0]},
                    sectorLabel: {$arrayElemAt: ["$sectorInfo.label",0]}
                }
            }
        ])

        return res.status(200).json({ interventions, origin: req.user.location })
    } catch (error) {
        next(error)
    }
}

export async function takeIntervention(req, res, next) {
    try {
        const { id } = req.params
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({ message_error: "Identifiant invalide." })
        }
        const radiusKm = Number(req.query.radiusKm)
        const problem = await checkSearchConditions(req.user, radiusKm)
        if (problem) return res.status(problem.status).json({ message_error: problem.message })

        // MongoDB attend le rayon du cercle en radians.
        const radiusRadians = radiusKm / 6378.1
        const intervention = await Intervention.findOneAndUpdate({
            _id: id,
            status: "a_prendre_en_charge",
            technician: null,
            location: { $geoWithin: { $centerSphere: [req.user.location.coordinates, radiusRadians] } }
        }, {
            $set: { status: "affectee", technician: req.user._id },
            $push: { history: { status: "affectee", actor: req.user._id, at: new Date() } }
        }, { returnDocument: "after", runValidators: true })

        if (intervention) return res.status(200).json({ intervention })
        if (!await Intervention.exists({ _id: id })) {
            return res.status(404).json({ message_error: "Intervention introuvable." })
        }
        return res.status(409).json({ message_error: "Intervention indisponible ou hors du rayon choisi." })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message_error: "Vous avez déjà une intervention active." })
        }
        next(error)
    }
}

export async function changeStatus(req, res, next) {
    try {
        const { id } = req.params
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({ message_error: "Identifiant invalide." })
        }
        const status = req.body?.status
        if (status !== "en_cours" && status !== "terminee") {
            return res.status(409).json({ message_error: "Transition de statut invalide." })
        }
        const starting = status === "en_cours"
        const at = new Date()
        const dates = starting ? { startedAt: at } : { completedAt: at }
        const intervention = await Intervention.findOneAndUpdate({
            _id: id, technician: req.user._id, status: starting ? "affectee" : "en_cours"
        }, {
            $set: { status, ...dates },
            $push: { history: { status, actor: req.user._id, at } }
        }, { returnDocument: "after", runValidators: true })

        if (intervention) return res.json({ intervention })
        const item = await Intervention.findById(id).select("technician")
        if (!item) return res.status(404).json({ message_error: "Intervention introuvable." })
        if (!item.technician?.equals(req.user._id)) return res.status(403).json({ message_error: "Mission réservée au technicien affecté." })
        return res.status(409).json({ message_error: "Le statut actuel ne permet pas cette action." })
    } catch (error) {
        next(error)
    }
}
