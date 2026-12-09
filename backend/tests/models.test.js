import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Sector from '../src/models/Sector.js';
import Site from '../src/models/Site.js';
import Intervention from '../src/models/Intervention.js';
import { getMongoUri } from '../src/config/db.js';

function interventionData(overrides = {}) {
  return {
    title: 'Panne electrique',
    description: 'Une prise ne fonctionne plus.',
    client: new mongoose.Types.ObjectId(),
    site: new mongoose.Types.ObjectId(),
    sector: new mongoose.Types.ObjectId(),
    location: { type: 'Point', coordinates: [-7.5898, 33.5731] },
    ...overrides,
  };
}

function treatmentData(data, status, technician) {
  const reportedAt = new Date(Date.now() - 60000);
  const assignedAt = new Date(reportedAt.getTime() + 1000);
  const startedAt = new Date(reportedAt.getTime() + 2000);
  const completedAt = new Date(reportedAt.getTime() + 3000);
  const history = [
    { status: 'a_prendre_en_charge', actor: data.client, at: reportedAt },
    { status: 'affectee', actor: technician, at: assignedAt },
  ];
  if (status !== 'affectee') history.push({ status: 'en_cours', actor: technician, at: startedAt });
  if (status === 'terminee') history.push({ status: 'terminee', actor: technician, at: completedAt });
  return {
    ...data, status, technician, history,
    startedAt: status === 'affectee' ? null : startedAt,
    completedAt: status === 'terminee' ? completedAt : null,
  };
}

test('models normalize identities and reject invalid GeoJSON or missing site ownership', async () => {
  const user = new User({ name: ' Test ', email: ' Client@Example.com ', password: 'password123', role: 'client' });
  await user.validate();
  assert.equal(user.name, 'Test');
  assert.equal(user.email, 'client@example.com');
  assert.equal(user.isAvailable, false);
  assert.equal(user.location, undefined);
  assert.equal(Object.hasOwn(user.toJSON(), 'password'), false);
  assert.equal(user.password, 'password123');

  for (const email of ['invalid', 'user@', '@example.com', 'user name@example.com']) {
    const invalid = new User({ name: 'Test', email, password: 'password123', role: 'client' });
    await assert.rejects(invalid.validate(), error => Boolean(error.errors.email));
  }
  user.isAvailable = true;
  await assert.rejects(user.validate(), error => Boolean(error.errors.isAvailable));
  user.isAvailable = false;
  user.location = { type: 'Point', coordinates: [-7.5898, 33.5731] };
  await assert.rejects(user.validate(), error => Boolean(error.errors.location));

  const technician = new User({ name: 'Tech', email: 'tech@example.com', password: 'password123', role: 'technicien' });
  technician.location = { type: 'Point', coordinates: [-7.5898, 33.5731] };
  await technician.validate();
  assert.ok(technician.locationUpdatedAt instanceof Date);
  technician.location = undefined;
  await technician.validate();
  assert.equal(technician.locationUpdatedAt, null);

  const sector = new Sector({ code: ' elec ', label: ' Electricite ' });
  await sector.validate();
  assert.equal(sector.code, 'ELEC');
  assert.equal(sector.label, 'Electricite');
  assert.equal(sector.isActive, true);
  await assert.rejects(new Sector({ code: 'ELEC', label: 'Electricite', isActive: null }).validate(), error => Boolean(error.errors.isActive));

  const invalidPoints = [
    undefined,
    { type: 'point', coordinates: [0, 0] },
    { type: 'Point', coordinates: [] },
    { type: 'Point', coordinates: [1] },
    { type: 'Point', coordinates: [1, 2, 3] },
    { type: 'Point', coordinates: [-181, 0] },
    { type: 'Point', coordinates: [181, 0] },
    { type: 'Point', coordinates: [0, -91] },
    { type: 'Point', coordinates: [0, 91] },
    { type: 'Point', coordinates: [Infinity, 0] },
  ];
  for (const location of invalidPoints) {
    await assert.rejects(new Intervention(interventionData({ location })).validate(), { name: 'ValidationError' });
  }
  for (const coordinates of [[-180, -90], [180, 90]]) {
    await new Intervention(interventionData({ location: { type: 'Point', coordinates } })).validate();
  }
  await assert.rejects(new Site({ name: 'Site', address: 'Adresse', location: interventionData().location }).validate(), error => {
    return Boolean(error.errors.client && error.errors.sector);
  });
});

test('interventions validate statuses, treatment dates, history and notes', async () => {
  const intervention = new Intervention(interventionData());
  await intervention.validate();
  assert.equal(intervention.status, 'a_prendre_en_charge');
  assert.equal(intervention.history[0].status, 'a_prendre_en_charge');
  assert.equal(intervention.history[0].actor.toString(), intervention.client.toString());
  assert.ok(intervention.history[0].at instanceof Date);

  for (const overrides of [
    { status: 'unknown' },
    { status: 'affectee' },
    { status: 'en_cours', technician: new mongoose.Types.ObjectId() },
    { status: 'terminee', technician: new mongoose.Types.ObjectId(), startedAt: new Date() },
    { notes: [{ text: '   ', author: intervention.client }] },
    { notes: [{ text: 'x'.repeat(1001), author: intervention.client }] },
    { notes: [{ text: 'Note sans auteur' }] },
    { history: [{ status: 'affectee' }] },
    { history: [] },
    { history: null },
    { technician: new mongoose.Types.ObjectId() },
    { startedAt: new Date() },
    { completedAt: new Date() },
    { history: [{ status: 'a_prendre_en_charge', actor: new mongoose.Types.ObjectId() }] },
  ]) {
    await assert.rejects(new Intervention(interventionData(overrides)).validate(), { name: 'ValidationError' });
  }
  const withNote = new Intervention(interventionData({ notes: [{ text: 'x'.repeat(1000), author: intervention.client }] }));
  await withNote.validate();
  assert.ok(withNote.notes[0].at instanceof Date);
});

test('interventions reject inconsistent dates and skipped status transitions', async () => {
  const data = interventionData();
  const technician = new mongoose.Types.ObjectId();
  const valid = treatmentData(data, 'terminee', technician);
  await new Intervention(valid).validate();

  const cases = [
    [{ ...valid, completedAt: new Date(valid.startedAt.getTime() - 1) }, 'completedAt'],
    [{ ...valid, startedAt: new Date(valid.history[0].at.getTime() - 1) }, 'startedAt'],
    [{ ...valid, history: [valid.history[0], valid.history[3]] }, 'history'],
    [{ ...valid, history: valid.history.slice(0, -1) }, 'history'],
    [{ ...valid, history: [valid.history[0], { ...valid.history[1], at: new Date(valid.history[0].at.getTime() - 1) }, ...valid.history.slice(2)] }, 'history'],
  ];
  for (const [input, field] of cases) {
    await assert.rejects(new Intervention(input).validate(), error => Boolean(error.errors[field]));
  }
});

test('MongoDB enforces normalized uniqueness, proximity queries and one active mission per technician', async (t) => {
  const dbName = `geoassist_models_test_${randomUUID().replaceAll('-', '')}`;
  t.after(async () => {
    try {
      if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  await mongoose.connect(getMongoUri(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/geoassist'), {
    dbName, serverSelectionTimeoutMS: 5000,
  });
  await Promise.all([User.init(), Sector.init(), Site.init(), Intervention.init()]);

  const client = await User.create({ name: 'Client', email: 'client@example.com', role: 'client', password: 'password123' });
  const technician = await User.create({ name: 'Technicien', email: 'tech@example.com', role: 'technicien', password: 'password123' });
  await assert.rejects(User.create({ name: 'Duplicate', email: ' CLIENT@EXAMPLE.COM ', role: 'client', password: 'password123' }), { code: 11000 });
  const sector = await Sector.create({ code: 'ELEC', label: 'Electricite' });
  await assert.rejects(Sector.create({ code: ' elec ', label: 'Duplicate' }), { code: 11000 });
  const site = await Site.create({ name: 'Site Centre', address: 'Adresse', client: client.id, sector: sector.id, location: interventionData().location });
  const data = interventionData({ client: client.id, sector: sector.id, site: site.id, location: site.location.toObject() });
  const nearby = await Intervention.create(data);
  await Intervention.create({ ...data, title: 'Panne eloignee', location: { type: 'Point', coordinates: [-7.4, 33.68] } });

  const results = await Intervention.aggregate([{
    $geoNear: {
      near: data.location,
      distanceField: 'distance',
      maxDistance: 1000,
      spherical: true,
      query: { status: 'a_prendre_en_charge' },
    },
  }]);
  assert.deepEqual(results.map(result => result._id.toString()), [nearby.id]);
  const populated = await Site.findById(site.id).populate('client sector');
  assert.equal(populated.client.email, client.email);
  assert.equal(populated.sector.code, 'ELEC');
  const populatedIntervention = await Intervention.findById(nearby.id).populate('client history.actor');
  populatedIntervention.notes.push({ text: 'Note du client', author: client.id });
  await populatedIntervention.save();
  await Site.updateOne({ _id: site.id }, { location: { type: 'Point', coordinates: [0, 0] } });
  assert.deepEqual((await Intervention.findById(nearby.id)).location.coordinates.toObject(), [-7.5898, 33.5731]);

  const active = await Intervention.create(treatmentData(data, 'affectee', technician.id));
  await assert.rejects(Intervention.create(treatmentData(data, 'en_cours', technician.id)), { code: 11000 });
  await Intervention.create(treatmentData(data, 'terminee', technician.id));
  active.status = 'en_cours';
  active.startedAt = new Date();
  active.history.push({ status: 'en_cours', actor: technician.id, at: active.startedAt });
  await active.save();
  active.status = 'terminee';
  active.completedAt = new Date();
  active.history.push({ status: 'terminee', actor: technician.id, at: active.completedAt });
  await active.save();
  await Intervention.create(treatmentData(data, 'affectee', technician.id));
});
