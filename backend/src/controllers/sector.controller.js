import Sector from "../models/Sector.js";

export async function getSectors(req,res,next){
    try{
        const filter = req.query.active === "true" ? {isActive :true} : {}
        const allSectors = await Sector.find(filter)
        return res.status(200).json({
            sectors : allSectors
        })
    }catch(error){
        next(error)
    }
}