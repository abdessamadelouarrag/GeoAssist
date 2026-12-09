import mongoose from "mongoose";
import geopointSchema from "./geoPoints.js";

const siteSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },
    address: {
        type : String,
        required : true,
        trim : true
    },
    client : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users",
        required : true
    },
    sector : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Sector",
        required : true
    },
    location : {
        type : geopointSchema,
        required : true
    }

}, {timestamps : true})

siteSchema.index({ client : 1, sector : 1 })

const Site = mongoose.model("Site", siteSchema)
export default Site
