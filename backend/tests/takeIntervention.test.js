import "dotenv/config"
import test from "node:test"
import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { once } from "node:events"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import app from "../src/app.js"
import { getMongoUri } from "../src/config/db.js"
import { User, Intervention } from "../src/models/index.js"

test("prise en charge : rayon, disponibilité et demandes simultanées", async t => {
    process.env.JWT_TOKEN = randomUUID()
    const dbName = "geoassist_take_test_" + randomUUID().replaceAll("-", "")
    await mongoose.connect(getMongoUri(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017"), { dbName })
    const server = app.listen(0, "127.0.0.1")
    t.after(async () => {
        await new Promise(resolve => server.close(resolve))
        if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase()
        await mongoose.disconnect()
    })
    await once(server, "listening")
    await Intervention.init()
    const location = { type: "Point", coordinates: [-7.58, 33.57] }
    const [first, second] = await User.create(["first", "second"].map(name => ({
        name, email: name + "@test.example", role: "technicien", password: "test-only-password",
        isAvailable: true, location
    })))
    const report = {
        title: "Panne", description: "Essai", location, client: new mongoose.Types.ObjectId(),
        site: new mongoose.Types.ObjectId(), sector: new mongoose.Types.ObjectId()
    }
    const [near, other, far] = await Intervention.create([
        report, { ...report }, { ...report, location: { type: "Point", coordinates: [0, 0] } }
    ])
    function request(user, intervention, action, body) {
        const token = jwt.sign({ sub: user.id }, process.env.JWT_TOKEN, { expiresIn: "5m" })
        return fetch(`http://127.0.0.1:${server.address().port}/api/interventions/${intervention.id}/${action}`, {
            method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify(body || {})
        })
    }
    const take = (user, item) => request(user, item, "prendre-en-charge?radiusKm=25")
    assert.equal((await take(first, far)).status, 409)
    await User.updateOne({ _id: first._id }, { isAvailable: false })
    assert.equal((await take(first, near)).status, 409)
    await User.updateOne({ _id: first._id }, { isAvailable: true })

    const claims = await Promise.all([take(first, near), take(second, near)])
    assert.deepEqual(claims.map(r => r.status).sort(), [200, 409])
    const winner = claims[0].ok ? first : second
    const saved = await Intervention.findById(near.id)
    assert.equal(saved.status, "affectee")
    assert.ok(saved.technician.equals(winner._id))
    assert.equal(saved.history.length, 2)
    assert.equal(saved.history[1].status, "affectee")
    assert.ok(saved.history[1].actor.equals(winner._id))
    assert.ok(saved.history[1].at instanceof Date)
    assert.equal((await take(winner, other)).status, 409)

    const free = claims[0].ok ? second : first
    const extra = await Intervention.create(report)
    const doubleClaim = await Promise.all([take(free, other), take(free, extra)])
    assert.deepEqual(doubleClaim.map(r => r.status).sort(), [200, 409])

    await t.test("seul le technicien affecté démarre puis clôture sa mission, une seule fois", async () => {
        const change = (user, status) => request(user, near, "statut", { status })
        assert.equal((await change(free, "en_cours")).status, 403)
        assert.equal((await change(winner, "terminee")).status, 409)
        await User.updateOne({ _id: winner._id }, { isAvailable: false })
        for (const status of ["en_cours", "terminee"]) {
            const changes = await Promise.all([change(winner, status), change(winner, status)])
            assert.deepEqual(changes.map(res => res.status).sort(), [200, 409])
        }
        const closed = await Intervention.findById(near.id)
        assert.deepEqual(closed.history.map(event => event.status), ["a_prendre_en_charge", "affectee", "en_cours", "terminee"])
        assert.equal(+closed.startedAt, +closed.history[2].at)
        assert.equal(+closed.completedAt, +closed.history[3].at)
        assert.ok(closed.history.slice(1).every(event => event.actor.equals(winner._id)))
        assert.equal((await change(winner, "en_cours")).status, 409)
        await User.updateOne({ _id: winner._id }, { isAvailable: true })
        const remaining = doubleClaim[0].ok ? extra : other
        assert.equal((await take(winner, remaining)).status, 200)
    })
})
