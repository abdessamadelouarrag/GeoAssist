import assert from 'node:assert/strict';
import test from 'node:test';
import { getMongoUri } from '../src/config/db.js';

test('Docker reaches the database configured on the host without changing credentials or options', () => {
  for (const hostname of ['localhost', '127.0.0.1', '[::1]']) {
    const uri = `mongodb://${hostname}:27017/geoassist`;
    assert.equal(getMongoUri(uri, false), uri);
    assert.equal(getMongoUri(uri, true), 'mongodb://host.docker.internal:27017/geoassist');
  }
  assert.equal(
    getMongoUri('mongodb://demo:p%40ss@127.0.0.1:27017/geoassist?authSource=admin', true),
    'mongodb://demo:p%40ss@host.docker.internal:27017/geoassist?authSource=admin'
  );
  for (const uri of [
    'mongodb://mongodb:27017/geoassist',
    'mongodb+srv://demo:password@cluster.example.com/geoassist',
    'mongodb://db.example.com:27017/localhost',
  ]) {
    assert.equal(getMongoUri(uri, true), uri);
  }
  assert.throws(() => getMongoUri('', true), /MONGODB_URI is required/);
});
