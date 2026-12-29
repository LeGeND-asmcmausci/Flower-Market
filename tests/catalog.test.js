import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../api/catalog.js';

test('catalog access boundary', async t => {
  const token = 'a'.repeat(64);
  process.env.JSONBIN_BIN = 'b'.repeat(24);
  process.env.JSONBIN_KEY = 'test-only';
  delete process.env.ADMIN_TOKEN;
  const upstream = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ products: [], privateField: 'not public' }));
  async function call(method, auth = '', body = { products: [] }) {
    const res = {
      setHeader() {}, status(code) { this.code = code; return this; },
      end() {}, json(data) { this.data = data; }
    };
    await catalog({method, headers: {authorization: 'Bearer ' + auth, 'content-type':'application/json'}, body}, res);
    return res;
  }
  assert.equal((await call('PUT', token)).code, 401);
  process.env.ADMIN_TOKEN = token;
  assert.equal((await call('POST', 'c'.repeat(64))).code, 401);
  assert.equal((await call('PUT')).code, 401);
  assert.equal((await call('DELETE', token)).code, 405);
  assert.equal((await call('PUT', token, {products:[{}]})).code, 400);
  assert.equal((await call('POST', token)).code, 204);
  assert.equal(upstream.mock.callCount(), 0);
  assert.deepEqual((await call('GET')).data, { products: [] });
  assert.equal((await call('PUT', token)).code, 204);
  assert.equal(upstream.mock.calls[1].arguments[1].headers['X-Access-Key'], 'test-only');
  delete process.env.JSONBIN_KEY;
  assert.equal((await call('PUT', token)).code, 503);
  assert.equal(upstream.mock.callCount(), 2);
});
