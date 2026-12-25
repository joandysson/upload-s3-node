import dotenv from 'dotenv'
import multer, { MulterError, Options } from 'multer'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'
import { S3Client } from '@aws-sdk/client-s3'
import multerS3 from 'multer-s3'
import { Env } from '../interfaces/IEnv'
import { Express } from 'express'
dotenv.config()
interface File extends Express.Multer.File {
  key: string
}

const { STORAGE_TYPE, BUCKET_NAME } = process.env as unknown as Env

const local = multer.diskStorage({
  destination: (_, __, cb) => {
    const directory = path.resolve(__dirname, '..', 'tmp', 'uploads')
    fs.mkdir(directory, { recursive: true }, error => cb(error, directory))
  },
  filename: (_, file, cb) => {
    const upload = file as File
    upload.key = `${Date.now()}-${file.originalname.replaceAll(' ', '')}`

    cb(null, upload.key)
  }
})

const s3 = () => multerS3({
  s3: new S3Client({}),
  bucket: BUCKET_NAME,
  contentType: multerS3.AUTO_CONTENT_TYPE,
  acl: 'public-read',
  key: (_, file, cb) => {
    crypto.randomBytes(16, (err, hash) => {
      if (err) return cb(err)

      const fileName = `${hash.toString('hex')}-${file.originalname}`

      cb(null, fileName)
    })
  }
})

const options: Options = {
  dest: path.resolve(__dirname, '..', 'tmp', 'uploads'),
  storage: STORAGE_TYPE === 's3' ? s3() : local,
  limits: {
    fileSize: 2 * 1024 * 1024
  },
  fileFilter: (_, file, cb) => {
    const allowedMimes = [
      'image/jpeg',
      'image/pjpeg',
      'image/png',
      'image/gif',
      'image/jpg'
    ]

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new MulterError('LIMIT_UNEXPECTED_FILE', 'Invalid file type.'))
      // cb(new Error('Invalid file type.'))
    }
  }
}

export default options
