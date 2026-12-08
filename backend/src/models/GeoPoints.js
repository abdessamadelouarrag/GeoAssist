import mongoose from "mongoose";

const geopointSchema = new mongoose.Schema({
    type : {
        type : String,
        enum : ["point"],
        default : "point",
        required : true
    },
    coordinates : {
        type : [Number],
        required : true,
        validate : {
            validator : function(coordinates){
                return(
                    coordinates.length == 2 && coordinates[0] >= -180 && coordinates[0] <= 180
                    && coordinates[1] >= -90 && coordinates[1] <= 90
                )
            }
        }
    }
},{_id : false})

export default geopointSchema