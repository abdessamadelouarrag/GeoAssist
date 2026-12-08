import mongoose from "mongoose";

const sectorSchema = new mongoose.Schema({
    code : {
        type : String,
        unique : true,
        required : true
    },
    label : {
        type : String,
        required : true
    },
    isActive : {
        type : Boolean,
        dafault : true
    }
}, {timestamps : true})

const Sector = mongoose.model("Sector", sectorSchema)
export default Sector