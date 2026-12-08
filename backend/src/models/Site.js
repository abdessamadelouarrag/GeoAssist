import mongoose from "mongoose";
import geopointSchema from "./geoPoints";

const siteSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    address: {
        type : String,
        required : true
    },
    location : {
        type : geopointSchema,
        required : true
    }

}, {timestamps : true})