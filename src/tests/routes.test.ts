import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import fs from 'node:fs/promises'
import path from 'node:path'

process.env.STORAGE_TYPE = 'local'
process.env.HOST = 'http://localhost'
process.env.PORT = '3000'
const app = require('../server').default
const Image = require('../app/models/Image').default

test('local upload, list and deletion use compiled HTTP entry point', async t => {
  const dir = path.resolve(__dirname, '..', 'tmp', 'uploads')
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise<void>(resolve => server.close(() => resolve())))
  const base = 'http://127.0.0.1:' + server.address().port + '/api/v1/image'
  let image: any
  t.mock.method(Image, 'create', async (value: any) => (image = { ...value, _id: 'fixture-id' }))
  t.mock.method(Image, 'find', async () => [image])
  t.mock.method(Image, 'findById', async () => ({ deleteOne: async () => fs.unlink(path.join(dir, image.filename)) }))
  const form = new FormData()
  form.append('image', new Blob(['fixture'], { type: 'image/png' }), 'test.png')
  const response = await fetch(base + '/upload', { method: 'POST', body: form })
  assert.equal(response.status, 201)
  const data = await response.json() as any
  assert.equal(data.name, 'test.png')
  assert.equal(await fs.readFile(path.join(dir, data.filename), 'utf8'), 'fixture')
  t.after(() => fs.rm(path.join(dir, data.filename), { force: true }))
  assert.equal((await fetch(base + '/uploads')).status, 200)
  assert.equal((await fetch(base + '/upload/fixture-id', { method: 'DELETE' })).status, 200)
  await assert.rejects(fs.stat(path.join(dir, data.filename)))
})
