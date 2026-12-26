import { z } from 'zod'

export function wrappedListSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    data: z.array(itemSchema),
    version: z.string().optional(),
  })
}
