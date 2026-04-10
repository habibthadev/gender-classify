import { z } from 'zod'
import { logger } from './logger.js'

const GenderizeResponseSchema = z.object({
  name: z.string(),
  gender: z.string().nullable(),
  probability: z.number(),
  count: z.number(),
})

export type GenderizeResponse = z.infer<typeof GenderizeResponseSchema>

export class GenderizeError extends Error {
  constructor(
    message: string,
    public readonly statusCode: 502 | 500,
  ) {
    super(message)
    this.name = 'GenderizeError'
  }
}

export async function fetchGender(name: string): Promise<GenderizeResponse> {
  const url = `https://api.genderize.io/?name=${encodeURIComponent(name)}`

  let response: Response
  try {
    response = await fetch(url)
  } catch (err) {
    logger.error({ err, name }, 'Genderize API unreachable')
    throw new GenderizeError('Failed to reach gender prediction service', 502)
  }

  if (!response.ok) {
    logger.error({ status: response.status, name }, 'Genderize API returned non-OK status')
    throw new GenderizeError('Gender prediction service returned an error', 502)
  }

  let raw: unknown
  try {
    raw = await response.json()
  } catch (err) {
    logger.error({ err }, 'Failed to parse Genderize response body')
    throw new GenderizeError('Invalid response from gender prediction service', 502)
  }

  const parsed = GenderizeResponseSchema.safeParse(raw)
  if (!parsed.success) {
    logger.error({ issues: parsed.error.issues }, 'Genderize response failed schema validation')
    throw new GenderizeError('Unexpected response shape from gender prediction service', 502)
  }

  return parsed.data
}