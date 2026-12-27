const PICTURE_SIZE = 512
export const PICTURE_TYPES = 'image/png,image/jpeg,image/webp'

// A picked file as the picture the profile keeps: the middle square of it,
// small, and drawn again, so nothing else in the file (where a photo was
// taken, for one) is kept. Throws if it isn't a picture.
export async function prepareAvatarPicture(file: Blob): Promise<string> {
  const image = await createImageBitmap(file)
  try {
    const side = Math.min(image.width, image.height)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = PICTURE_SIZE
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No canvas')
    context.imageSmoothingQuality = 'high'
    context.drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      PICTURE_SIZE,
      PICTURE_SIZE,
    )
    return canvas.toDataURL('image/webp', 0.9)
  } finally {
    image.close()
  }
}
