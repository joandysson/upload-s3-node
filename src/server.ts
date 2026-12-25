import express from 'express'
import routers from './routers/index'
import errorHandler from './app/errors/handler'
import cors from 'cors'
import path from 'path'
import { connectDatabase } from './database/connect'
import { Env } from './interfaces/IEnv'

const { HOST, PORT } = process.env as unknown as Env

const app = express()

app.use(cors({
  exposedHeaders: ['*']
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/files', express.static(path.resolve(__dirname, 'tmp', 'uploads')))
app.use('/api/v1', routers)
app.use(errorHandler)

async function start () {
  await connectDatabase()
  return app.listen(Number(PORT) || 3000, () => console.log('api', `server ${HOST}:${PORT}`))
}

if (require.main === module) {
  start().catch((error: Error) => {
    console.error('Failed to start:', error.message)
    process.exitCode = 1
  })
}

export default app
