import mongoose from "mongoose";
import geopointSchema from "./geoPoints.js";

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },
    email : {
        type : String,
        required : true,
        unique : true,
        trim : true,
        lowercase : true,
        match : [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Adresse e-mail invalide."]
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
    },
    isAvailable : {
        type : Boolean,
        required : true,
        default : false
    },
    location : {
        type : geopointSchema,
        default : undefined
    },
    locationUpdatedAt : {
        type : Date,
        default : null
    }
}, {timestamps : true})

userSchema.pre("validate", function() {
    if (this.role !== "technicien") {
        if (this.isAvailable) this.invalidate("isAvailable", "Seul un technicien peut etre disponible.")
        if (this.location) this.invalidate("location", "La position est reservee aux techniciens.")
        if (this.locationUpdatedAt) this.invalidate("locationUpdatedAt", "La position est reservee aux techniciens.")
        return
    }

    if (this.location && this.isModified("location")) {
        this.locationUpdatedAt = new Date()
    }
    if (!this.location) {
        this.locationUpdatedAt = null
    }
})

userSchema.set("toJSON", {
    transform : function(document, result) {
        delete result.password
        return result
    }
})

const User = mongoose.model("users", userSchema)
export default User
