import { describe, expect, it } from 'vitest'
import {
  PhotoCompressionError,
  PhotoCompressionService,
} from '@src/core/gate/PhotoCompressionService'

describe('PhotoCompressionService', () => {
  it('rejects non-image files', async () => {
    const svc = new PhotoCompressionService()
    const file = new File(['text'], 'note.txt', { type: 'text/plain' })
    await expect(svc.compressToJpeg(file)).rejects.toBeInstanceOf(
      PhotoCompressionError,
    )
  })
})
