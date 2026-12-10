import Site from "../models/Site.js";
import Sector from "../models/Sector.js"
import mongoose from "mongoose";
import Intervention from "../models/Intervention.js"

export async function createSite(req, res, next) {
    try {
        const { name, address, sector, location } = req.body

        if (!name || !address || !sector || !location) {
            return res.status(400).json({
                message_error: "Obligation Tout Les Champs !"
            })
        }

        if (!mongoose.isObjectIdOrHexString(sector)) {
            return res.status(400).json({
                message_error: "ID secteur invalide"
            })
        }

        const foundSector = await Sector.findById(sector)
        if (!foundSector) {
            return res.status(404).json({
                message_error: "Sector Introvable !"
            })
        }
        if (!foundSector.isActive) {
            return res.status(400).json({
                message_error: "Sector inActive !"
            })
        }

        const createSite = await Site.create({
            name,
            address,
            sector,
            location,
            client: req.user._id
        })

        return res.status(201).json({ createSite })
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message_error: "Donnees invalides"
            })
        }
        next(error)
    }
}

export async function getMySites(req, res, next) {
    try {
        const sites = await Site.find({ client: req.user._id }).populate("sector", "code label isActive").lean()
        const reported = await Intervention.distinct("site", { site: { $in: sites.map(site => site._id) } })
        const reportedIds = new Set(reported.map(id => id.toString()))
        const mySites = sites.map(site => ({ ...site, hasIntervention: reportedIds.has(site._id.toString()) }))
        return res.status(200).json({ mySites })
    } catch (error) {
        next(error)
    }
}

export async function updateSite(req, res, next) {
    try {
        const { id } = req.params
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message_error: "Invalide Id !"
            })
        }
        const checkSite = await Site.findById(id)
        if (!checkSite) {
            return res.status(404).json({
                message_error: "Introvable Site !"
            })
        }
        if (checkSite.client?.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message_error: "Invalide Permetion to this user !"
            })
        }
        const { name, address, sector, location } = req.body
        if (name !== undefined) checkSite.name = name;
        if (address !== undefined) checkSite.address = address

        const hasIntervention = await Intervention.exists({ site: checkSite._id })
        const oldSector = checkSite.sector.toString()
        const oldLocation = checkSite.location.toObject()

        if (sector !== undefined) checkSite.sector = sector
        if (location !== undefined) checkSite.location = location

        //valid site & sector before cmp id
        await checkSite.validate()

        const sectorChanged = checkSite.sector.toString() !== oldSector

        const locationChanged =
            checkSite.location.type !== oldLocation.type ||
            checkSite.location.coordinates.some(
                (value, index) => value !== oldLocation.coordinates[index]
            )

        if (hasIntervention && (sectorChanged || locationChanged)) {
            return res.status(409).json({
                message_error: "Le secteur et la position sont verrouilles"
            })
        }

        if (sectorChanged) {
            const foundSector = await Sector.findById(checkSite.sector)

            if (!foundSector) {
                return res.status(404).json({
                    message_error: "Secteur introuvable"
                })
            }

            if (!foundSector.isActive) {
                return res.status(400).json({
                    message_error: "Secteur inactif"
                })
            }
        }
        await checkSite.save();
        return res.status(200).json({
            site: checkSite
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
