import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config()

export async function connectDatabase () {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is required')
  await mongoose.connect(process.env.MONGO_URL)
  console.log('Database connected')
}
