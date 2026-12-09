import mongoose from "mongoose";

const sectorSchema = new mongoose.Schema({
    code : {
        type : String,
        unique : true,
        required : true,
        trim : true,
        uppercase : true
    },
    label : {
        type : String,
        required : true,
        trim : true
    },
    isActive : {
        type : Boolean,
        required : true,
        default : true
    }
}, {timestamps : true})

const Sector = mongoose.model("Sector", sectorSchema)
export default Sector
