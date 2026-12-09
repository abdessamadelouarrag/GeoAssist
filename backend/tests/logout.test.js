import 'dotenv/config';
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import RevokedToken from '../src/models/RevokedToken.js';
import { verifyToken } from '../src/middlewares/validation.middleware.js';
import { getMongoUri } from '../src/config/db.js';

test('logout revokes only the current session for clients and technicians', async (t) => {
  process.env.JWT_TOKEN = randomUUID();
  const uri = getMongoUri(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/geoassist');
  const dbName = `geoassist_logout_test_${randomUUID().replaceAll('-', '')}`;
  const options = { dbName, serverSelectionTimeoutMS: 5000 };
  let server;

  t.after(async () => {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
        });
      }
    } finally {
      try {
        if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
          await mongoose.connection.dropDatabase();
        }
      } finally {
        await mongoose.disconnect();
      }
    }
  });

  await mongoose.connect(uri, options);
  await Promise.all([User.init(), RevokedToken.init()]);

  const testApp = express();
  testApp.get('/private', verifyToken, (req, res) => res.json({ role: req.user.role }));
  testApp.use(app);
  server = testApp.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;

  function request(path, token, method = 'POST', body) {
    return fetch(`${base}${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  assert.equal((await request('/api/logout')).status, 401);
  assert.equal((await request('/api/logout', 'invalid-token')).status, 401);

  for (const role of ['client', 'technicien']) {
    const password = 'TestPassword123!';
    const email = `${role}@geoassist.test`;
    const user = await User.create({
      name: 'Logout Test', email, role, password: await bcrypt.hash(password, 4),
    });
    const expiredToken = jwt.sign({ sub: user.id }, process.env.JWT_TOKEN, { expiresIn: -1 });
    assert.equal((await request('/api/logout', expiredToken)).status, 401);

    async function login() {
      const response = await request('/api/login', null, 'POST', { email, password });
      assert.equal(response.status, 200);
      return (await response.json()).token;
    }

    const token = await login();
    const otherToken = await login();
    assert.notEqual(token, otherToken);
    assert.equal((await request('/private', token, 'GET')).status, 200);

    const logout = await request('/api/logout', token);
    assert.equal(logout.status, 200);
    assert.deepEqual(await logout.json(), { message_success: 'Deconnexion reussie.' });
    const revoked = await RevokedToken.findOne({
      tokenHash: createHash('sha256').update(token).digest('hex'),
    });
    assert.ok(revoked);
    assert.equal(revoked.expiresAt.getTime(), jwt.decode(token).exp * 1000);

    await mongoose.disconnect();
    await mongoose.connect(uri, options);
    assert.equal((await request('/private', token, 'GET')).status, 401);
    assert.equal((await request('/api/logout', token)).status, 401);
    assert.equal((await request('/private', otherToken, 'GET')).status, 200);
    assert.equal((await request('/private', await login(), 'GET')).status, 200);
  }

  const indexes = await RevokedToken.collection.indexes();
  assert.ok(indexes.some((index) => index.key.expiresAt === 1 && index.expireAfterSeconds === 0));
});
