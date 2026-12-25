import { test } from 'node:test'
import assert from 'node:assert/strict'
import { verifyLabelType } from '../app/utils/rekognitionUtils'

test('Rekognition label categorization', async () => {
  assert.equal(await verifyLabelType(['Person']), 'Pessoa')
  assert.equal(await verifyLabelType(['Unknown']), 'Desconhecido')
})
