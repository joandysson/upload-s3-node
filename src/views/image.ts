import { IImage } from '../interfaces/IImage'

export function renderImage (image: IImage) {
  const { _id, name, type, filename, size, url, createdAt } = image

  return {
    id: _id,
    name,
    type,
    filename,
    size,
    url,
    createdAt
  }
}

export function renderListImage (image: IImage[]) {
  return image.map(image => renderImage(image))
}
