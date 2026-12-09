import mongoose from "mongoose";

const geopointSchema = new mongoose.Schema({
    type : {
        type : String,
        enum : ["Point"],
        default : "Point",
        required : true
    },
    coordinates : {
        type : [Number],
        required : true,
        validate : {
            validator : function(coordinates){
                return(
                    Array.isArray(coordinates) && coordinates.length === 2
                    && coordinates.every(Number.isFinite)
                    && coordinates[0] >= -180 && coordinates[0] <= 180
                    && coordinates[1] >= -90 && coordinates[1] <= 90
                )
            },
            message : "Coordonnees invalides : [longitude, latitude]."
        }
    }
},{_id : false})

export default geopointSchema
