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
    function take(user, intervention) {
        const token = jwt.sign({ sub: user.id }, process.env.JWT_TOKEN, { expiresIn: "5m" })
        return fetch(`http://127.0.0.1:${server.address().port}/api/interventions/${intervention.id}/prendre-en-charge?radiusKm=25`, {
            method: "PATCH", headers: { Authorization: `Bearer ${token}` }
        })
    }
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
})
