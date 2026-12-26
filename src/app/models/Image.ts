import { Env } from '../../interfaces/IEnv'
import { params, verifyLabelType } from '../utils/rekognitionUtils'
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { RekognitionClient, DetectLabelsCommand } from '@aws-sdk/client-rekognition'
import path from 'path'
import { promisify } from 'util'
import fs from 'fs'
import mongoose, { Schema } from 'mongoose'
import dotenv from 'dotenv'
import { IImage } from '../../interfaces/IImage'
dotenv.config()

const { HOST, PORT, STORAGE_TYPE, BUCKET_NAME } = process.env as unknown as Env
const s3 = new S3Client({})

const ImageSchema = new Schema<IImage>({
  id: String,
  name: String,
  type: String,
  filename: String,
  size: Number,
  url: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
})

ImageSchema.pre('save', async function (this:IImage) {
  this.url = this.url || `${HOST}:${PORT}/files/${this.filename}`

  if (STORAGE_TYPE === 's3') {
    const labels = await detectImage(this.filename)
    if (!labels) return
    this.type = await verifyLabelType(labels)
  }
})

async function detectImage (filename: string): Promise<(string | undefined)[] | undefined> {
  const client = new RekognitionClient({})
  const response = await client.send(new DetectLabelsCommand(params(BUCKET_NAME, filename)))
  return response.Labels?.map(label => label.Name)
}

ImageSchema.pre('deleteOne', { document: true, query: false }, async function (this:IImage) {
  if (STORAGE_TYPE === 's3') {
    return s3.send(new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: this.filename
    }))
  }

  return promisify(fs.unlink)(path.resolve(__dirname, '..', '..', 'tmp', 'uploads', this.filename))
})

export default mongoose.model<IImage>('Image', ImageSchema)
