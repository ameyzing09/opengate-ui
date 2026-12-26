const MAX_WIDTH = 800
const INITIAL_QUALITY = 0.85
const MIN_QUALITY = 0.5
const TARGET_BYTES = 300_000

export class PhotoCompressionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PhotoCompressionError'
  }
}

export class PhotoCompressionService {
  async compressToJpeg(file: File): Promise<Blob> {
    if (!file.type.startsWith('image/')) {
      throw new PhotoCompressionError('NOT_IMAGE')
    }
    const bitmap = await loadBitmap(file)
    try {
      const { width, height } = scaleDimensions(bitmap.width, bitmap.height)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new PhotoCompressionError('CANVAS_UNAVAILABLE')
      ctx.drawImage(bitmap, 0, 0, width, height)
      return await encodeUnderBudget(canvas)
    } finally {
      bitmap.close()
    }
  }
}

async function loadBitmap(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file)
  } catch {
    throw new PhotoCompressionError('DECODE_FAILED')
  }
}

function scaleDimensions(
  w: number,
  h: number,
): { width: number; height: number } {
  if (w <= MAX_WIDTH) return { width: w, height: h }
  const ratio = MAX_WIDTH / w
  return { width: MAX_WIDTH, height: Math.round(h * ratio) }
}

async function encodeUnderBudget(canvas: HTMLCanvasElement): Promise<Blob> {
  let quality = INITIAL_QUALITY
  while (quality >= MIN_QUALITY) {
    const blob = await canvasToJpeg(canvas, quality)
    if (blob.size <= TARGET_BYTES) return blob
    quality -= 0.1
  }
  const fallback = await canvasToJpeg(canvas, MIN_QUALITY)
  if (fallback.size === 0) throw new PhotoCompressionError('ENCODE_FAILED')
  return fallback
}

function canvasToJpeg(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new PhotoCompressionError('ENCODE_FAILED')),
      'image/jpeg',
      quality,
    )
  })
}
