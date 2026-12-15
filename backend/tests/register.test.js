import test from "node:test"
import assert from "node:assert/strict"
import bcrypt from "bcryptjs"
import User from "../src/models/User.js"
import { register } from "../src/controllers/auth.controller.js"

const account = { name: " Client ", email: " Client@Example.test ", password: "Example123!", role: "client" }

async function submit(fields = {}) {
    const res = {
        status(code) { this.code = code; return this },
        json(body) { this.body = body }
    }
    await register({ body: { ...account, ...fields } }, res, assert.ifError)
    return res
}

test("L’inscription normalise l’adresse et conserve uniquement le mot de passe haché", async t => {
    const create = t.mock.method(User, "create", async data => ({ ...data, _id: "123" }))
    const res = await submit({ role: "technicien" })
    assert.equal(res.code, 201)
    const [data] = create.mock.calls[0].arguments
    assert.equal(data.email, "client@example.test")
    assert.equal(data.role, "technicien")
    assert.ok(await bcrypt.compare(account.password, data.password))
    assert.deepEqual(res.body.infoUser, { id: "123", name: "Client" })
})

test("Les inscriptions invalides sont refusées avant l’enregistrement", async t => {
    const create = t.mock.method(User, "create", assert.fail)
    for (const fields of [{ name: "  " }, { role: "admin" }, { password: "court" }, { password: "é".repeat(37) }]) {
        assert.equal((await submit(fields)).code, 400)
    }
    assert.equal(create.mock.callCount(), 0)
})

test("Une adresse déjà enregistrée renvoie un conflit", async t => {
    t.mock.method(User, "create", async () => { throw Object.assign(new Error(), { code: 11000 }) })
    const res = await submit()
    assert.equal(res.code, 409)
    assert.match(res.body.message_error, /déjà/)
})
