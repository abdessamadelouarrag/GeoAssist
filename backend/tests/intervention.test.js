import test from "node:test"
import assert from "node:assert/strict"
import mongoose from "mongoose"
import Intervention from "../src/models/Intervention.js"
import { takeIntervention, changeStatus } from "../src/controllers/intervention.controller.js"

function request() {
    return {
        params: { id: new mongoose.Types.ObjectId().toString() },
        query: { radiusKm: "25" },
        user: {
            _id: new mongoose.Types.ObjectId(),
            isAvailable: true,
            location: { type: "Point", coordinates: [-7.6, 33.6] }
        }
    }
}

function response() {
    return {
        status(code) { this.code = code; return this },
        json(body) { this.body = body }
    }
}

test("Prendre une intervention prépare son affectation et son historique", async t => {
    const req = request()
    const res = response()
    t.mock.method(Intervention, "exists", async () => null)
    const save = t.mock.method(Intervention, "findOneAndUpdate", async () => ({ _id: req.params.id }))

    await takeIntervention(req, res, assert.ifError)

    assert.equal(res.code, 200)
    const update = save.mock.calls[0].arguments[1]
    assert.deepEqual(update.$set, { status: "affectee", technician: req.user._id })
    const entry = update.$push.history
    assert.equal(entry.status, "affectee")
    assert.equal(entry.actor, req.user._id)
    assert.ok(entry.at instanceof Date)
})

for (const cas of ["indisponible", "occupé"]) {
    test(`Un technicien ${cas} ne peut pas prendre une intervention`, async t => {
        const req = request()
        const res = response()
        req.user.isAvailable = cas !== "indisponible"
        const missionActive = cas === "occupé" ? { _id: req.params.id } : null
        t.mock.method(Intervention, "exists", async () => missionActive)
        const save = t.mock.method(Intervention, "findOneAndUpdate", async () => null)

        await takeIntervention(req, res, assert.ifError)

        assert.equal(res.code, 409)
        assert.equal(save.mock.callCount(), 0)
    })
}

test("Le technicien affecté doit démarrer la mission avant de la clôturer", async t => {
    const req = request()
    const res = response()
    req.body = { status: "terminee" }
    const mission = { status: "affectee", technician: req.user._id }
    const save = t.mock.method(Intervention, "findOneAndUpdate", async filter =>
        filter.status === mission.status ? mission : null
    )
    t.mock.method(Intervention, "findById", () => ({ select: async () => mission }))

    await changeStatus(req, res, assert.ifError)

    assert.equal(save.mock.calls[0].arguments[0].status, "en_cours")
    assert.equal(res.code, 409)
})
