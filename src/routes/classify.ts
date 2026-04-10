import { Hono } from 'hono'
import { fetchGender, GenderizeError } from '../lib/genderize.js'
import { logger } from '../lib/logger.js'

const classify = new Hono()

classify.get('/', async (c) => {
  const searchParams = new URL(c.req.url).searchParams

  // Treat bracket-style params as non-string input (e.g. ?name[]=a)
  if (searchParams.has('name[]')) {
    return c.json(
      { status: 'error', message: 'name must be a string' },
      422,
    )
  }

  // Detect multi-value name (?name=a&name=b) — non-string, 422
  const nameValues = c.req.queries('name')
  if (nameValues !== undefined && nameValues.length > 1) {
    return c.json(
      { status: 'error', message: 'name must be a string' },
      422,
    )
  }

  const name = c.req.query('name')

  // Missing or empty → 400
  if (name === undefined || name.trim() === '') {
    return c.json(
      { status: 'error', message: 'Missing or empty name parameter' },
      400,
    )
  }

  try {
    const result = await fetchGender(name)

    // Genderize has no data for this name
    if (result.gender === null || result.count === 0) {
      return c.json(
        { status: 'error', message: 'No prediction available for the provided name' },
        422,
      )
    }

    const sample_size = result.count
    const is_confident = result.probability >= 0.7 && sample_size >= 100

    return c.json({
      status: 'success',
      data: {
        name: result.name,
        gender: result.gender,
        probability: result.probability,
        sample_size,
        is_confident,
        processed_at: new Date().toISOString(),
      },
    })
  } catch (err) {
    if (err instanceof GenderizeError) {
      return c.json({ status: 'error', message: err.message }, err.statusCode)
    }

    logger.error({ err }, 'Unexpected error in GET /api/classify')
    return c.json({ status: 'error', message: 'Internal server error' }, 500)
  }
})

export { classify }
