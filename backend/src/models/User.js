import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true,
        minLength : 8
    },
    role : {
        type : String,
        enum : ["client", "technicien"],
        required : true
    }
}, {timestamps : true})

const User = mongoose.model("users", userSchema)
export default User