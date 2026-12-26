const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

process.env.IMAGEKIT_PRIVATE_KEY = 'test-only';
const app = require('../src/app');
const storage = require('../src/services/storage.service');
const Post = require('../src/models/post.model');

let server, base;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('serves the photo library', async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Photo library/);
});

test('returns stored posts', async (t) => {
  const posts = [{ caption: 'Sunrise', imageUrl: 'https://example.com/photo.jpg' }];
  t.mock.method(Post, 'find', async () => posts);
  const response = await fetch(base + '/posts');
  assert.deepEqual(await response.json(), { posts });
});

test('requires an image and a nonblank caption before uploading', async (t) => {
  const upload = t.mock.method(storage, 'uploadImage', async () => {});
  const empty = await fetch(base + '/posts', { method: 'POST' });
  assert.equal(empty.status, 400);
  const body = new FormData();
  body.append('image', new Blob(['sample']), 'photo.jpg');
  body.append('caption', '  ');
  const blank = await fetch(base + '/posts', { method: 'POST', body });
  assert.equal(blank.status, 400);
  assert.equal(upload.mock.callCount(), 0);
});

test('saves the uploaded URL and trimmed caption', async (t) => {
  const imageUrl = 'https://example.com/photo.jpg';
  const upload = t.mock.method(storage, 'uploadImage', async () => imageUrl);
  const create = t.mock.method(Post, 'create', async () => {});
  const body = new FormData();
  body.append('image', new Blob(['sample'], { type: 'image/jpeg' }), 'photo.jpg');
  body.append('caption', ' Sunrise ');
  const response = await fetch(base + '/posts', { method: 'POST', body });
  assert.equal(response.status, 201);
  assert.equal(upload.mock.calls[0].arguments[0].originalname, 'photo.jpg');
  assert.deepEqual(create.mock.calls[0].arguments, [{ imageUrl, caption: 'Sunrise' }]);
});
