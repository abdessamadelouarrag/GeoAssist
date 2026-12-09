import mongoose from "mongoose";
import geopointSchema from "./geoPoints.js";

const statuses = ["a_prendre_en_charge", "affectee", "en_cours", "terminee"];
const nextStatus = {
    a_prendre_en_charge : "affectee",
    affectee : "en_cours",
    en_cours : "terminee"
};

const historySchema = new mongoose.Schema({
    status : {
        type : String,
        enum : statuses,
        required : true
    },
    actor : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users",
        required : true
    },
    at : {
        type : Date,
        default : Date.now,
        required : true
    }
}, { _id : false })

const noteSchema = new mongoose.Schema({
    text : {
        type : String,
        required : true,
        trim : true,
        minLength : 1,
        maxLength : 1000
    },
    author : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users",
        required : true
    },
    at : {
        type : Date,
        default : Date.now,
        required : true
    }
}, { _id : false })

const interventionSchema = new mongoose.Schema({
    title : {
        type : String,
        required : true,
        trim : true
    },
    description : {
        type : String,
        required : true,
        trim : true
    },
    client : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users",
        required : true
    },
    site : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Site",
        required : true
    },
    sector : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Sector",
        required : true
    },
    // Copie du point du site au moment du signalement.
    location : {
        type : geopointSchema,
        required : true
    },
    status : {
        type : String,
        enum : statuses,
        default : "a_prendre_en_charge",
        required : true
    },
    technician : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users",
        default : null,
        required : function() {
            return this.status !== "a_prendre_en_charge"
        }
    },
    startedAt : {
        type : Date,
        default : null,
        required : function() {
            return this.status === "en_cours" || this.status === "terminee"
        }
    },
    completedAt : {
        type : Date,
        default : null,
        required : function() {
            return this.status === "terminee"
        }
    },
    history : {
        type : [historySchema],
        default : function() {
            return [{ status : "a_prendre_en_charge", actor : this.client }]
        },
        validate : {
            validator : function(history) {
                return Array.isArray(history) && history.length > 0
            },
            message : "L'historique doit contenir le signalement initial."
        }
    },
    notes : {
        type : [noteSchema],
        default : []
    }
}, { timestamps : true })

interventionSchema.pre("validate", function() {
    if (this.status === "a_prendre_en_charge" && this.technician) {
        this.invalidate("technician", "Un signalement en attente ne peut pas avoir de technicien.")
    }
    if (!["en_cours", "terminee"].includes(this.status) && this.startedAt) {
        this.invalidate("startedAt", "Cette intervention n'a pas encore demarre.")
    }
    if (this.status !== "terminee" && this.completedAt) {
        this.invalidate("completedAt", "Cette intervention n'est pas terminee.")
    }
    if (this.startedAt && this.completedAt && this.completedAt < this.startedAt) {
        this.invalidate("completedAt", "La fin doit etre apres le debut de l'intervention.")
    }

    const history = this.history
    if (!history?.length) return

    const firstActor = history[0].actor?._id || history[0].actor
    const client = this.client?._id || this.client
    if (history[0].status !== "a_prendre_en_charge" || !firstActor?.equals(client)) {
        this.invalidate("history", "L'historique doit commencer par le signalement du client.")
    }
    for (let index = 1; index < history.length; index++) {
        const previous = history[index - 1]
        const current = history[index]
        if (nextStatus[previous.status] !== current.status || current.at < previous.at) {
            this.invalidate("history", "Transition ou ordre des dates invalide dans l'historique.")
        }
    }
    const last = history[history.length - 1]
    if (last.status !== this.status) {
        this.invalidate("history", "La derniere entree doit correspondre au statut actuel.")
    }
    if (this.startedAt && this.startedAt < history[0].at) {
        this.invalidate("startedAt", "Le debut ne peut pas preceder le signalement.")
    }
})

interventionSchema.index({ location : "2dsphere" })
interventionSchema.index({ client : 1, sector : 1, createdAt : -1 })
interventionSchema.index({ technician : 1, status : 1 })
interventionSchema.index({ site : 1 })

// Un technicien ne peut avoir qu'une seule intervention active.
interventionSchema.index({ technician : 1 }, {
    unique : true,
    partialFilterExpression : {
        technician : { $type : "objectId" },
        status : { $in : ["affectee", "en_cours"] }
    }
})

const Intervention = mongoose.model("Intervention", interventionSchema)
export default Intervention
