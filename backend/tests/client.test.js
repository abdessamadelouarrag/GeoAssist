import "dotenv/config"
import test from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { once } from "node:events"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import app from "../src/app.js"
import { getMongoUri } from "../src/config/db.js"
import { User, Sector, Site, Intervention } from "../src/models/index.js"

test("client statistics and journal respect ownership, reporting dates and closure", async t => {
    process.env.JWT_TOKEN = randomUUID()
    const dbName = "geoassist_client_test_" + randomUUID().replaceAll("-", "")
    const uri = getMongoUri(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/geoassist")
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 })
    const server = app.listen(0, "127.0.0.1")
    t.after(async () => {
        await new Promise(resolve => server.close(resolve))
        if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase()
        await mongoose.disconnect()
    })
    await once(server, "listening")
    const base = `http://127.0.0.1:${server.address().port}/api`
    const [client, other, tech] = await User.create(["client", "client", "technicien"].map((role, i) => ({
        name: role, role, email: `test${i}@test.example`, password: "test-only-password"
    })))
    const sector = await Sector.create({ code: "ARCH", label: "Archives", isActive: false })
    const location = { type: "Point", coordinates: [-7.58, 33.57] }
    const site = await Site.create({ name: "Atelier", address: "Rue test", sector: sector._id, client: client._id, location })
    const reported = new Date("2026-01-04T23:50:00Z")
    const open = { client: client._id, site: site._id, sector: sector._id, location, title: "Panne", description: "Essai", createdAt: reported }
    const [report, foreign] = await Intervention.create([open, { ...open, client: other._id }])
    for (const minutes of [30, 90]) {
        const completedAt = new Date(+reported + minutes * 60000)
        const history = [
            { status: "a_prendre_en_charge", actor: client._id, at: reported },
            { status: "affectee", actor: tech._id, at: reported },
            { status: "en_cours", actor: tech._id, at: reported },
            { status: "terminee", actor: tech._id, at: completedAt }
        ]
        await Intervention.create({ ...open, status: "terminee", technician: tech._id, startedAt: reported, completedAt, history })
    }
    async function request(path, user, body) {
        const token = jwt.sign({ sub: user.id }, process.env.JWT_TOKEN, { expiresIn: "5m" })
        return fetch(base + path, {
            method: body ? "POST" : "GET",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: body ? JSON.stringify(body) : undefined
        })
    }
    const period = "/statistiques/secteurs?from=2026-01-04&to=2026-01-04"
    const stats = await (await request(period, client)).json()
    assert.deepEqual(stats.statistics, [{ _id: sector.id, label: "Archives", total: 3, completed: 2, averageMinutes: 60 }])
    const otherStats = await (await request(period, other)).json()
    assert.equal(otherStats.statistics[0].averageMinutes, null)
    assert.equal(otherStats.statistics[0].total, 1)
    assert.deepEqual((await (await request("/statistiques/secteurs?from=2026-01-05", client)).json()).statistics, [])
    assert.equal((await request(period, tech)).status, 403)
    assert.equal((await request("/statistiques/secteurs?from=2026-02-30", client)).status, 400)
    assert.equal((await request(`/interventions/${foreign.id}?view=detail`, client)).status, 403)
    const notes = `/interventions/${report.id}/notes`
    assert.equal((await request(notes, other, { text: "Interdit" })).status, 403)
    assert.equal((await request(notes, client, { text: "  " })).status, 400)
    assert.equal((await request(notes, client, { text: " Observation " })).status, 201)
    const detail = await (await request(`/interventions/${report.id}?view=detail`, client)).json()
    assert.equal(detail.intervention.notes[0].text, "Observation")
    assert.equal(detail.intervention.notes[0].author._id, client.id)
    assert.equal(detail.intervention.history[0].actor.name, client.name)
    const closed = await Intervention.findOne({ status: "terminee" })
    assert.equal((await request(`/interventions/${closed.id}/notes`, client, { text: "Trop tard" })).status, 409)
})
