import Intervention from "../models/Intervention.js"
import Sector from "../models/Sector.js"

function validDay(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
    const date = new Date(value)
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export async function sectorStatistics(req, res, next) {
    try {
        const { from, to } = req.query
        if ((from !== undefined && !validDay(from)) || (to !== undefined && !validDay(to)) || (from && to && from > to)) {
            return res.status(400).json({ message_error: "Période invalide." })
        }
        const match = { client: req.user._id }
        if (from || to) {
            match.createdAt = {}
            if (from) match.createdAt.$gte = new Date(from)
            if (to) match.createdAt.$lt = new Date(new Date(to).getTime() + 86400000)
        }
        const completed = { $eq: ["$status", "terminee"] }
        const statistics = await Intervention.aggregate([
            { $match: match },
            { $group: {
                _id: "$sector",
                total: { $sum: 1 },
                completed: { $sum: { $cond: [completed, 1, 0] } },
                averageMinutes: { $avg: { $cond: [
                    completed, { $divide: [{ $subtract: ["$completedAt", "$createdAt"] }, 60000] }, null
                ] } }
            } },
            { $lookup: { from: Sector.collection.name, localField: "_id", foreignField: "_id", as: "sector" } },
            { $project: { label: { $arrayElemAt: ["$sector.label", 0] }, total: 1, completed: 1, averageMinutes: 1 } },
            { $sort: { label: 1, _id: 1 } }
        ])
        res.json({ statistics })
    } catch (error) {
        next(error)
    }
}
