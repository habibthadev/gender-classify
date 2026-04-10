import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { classify } from './routes/classify.js'
import { logger } from './lib/logger.js'

const app = new Hono()

app.use('*', cors({ origin: '*' }))

app.route('/api/classify', classify)

app.notFound((c) =>
  c.json({ status: 'error', message: 'Not found' }, 404),
)

app.onError((err, c) => {
  logger.error({ err }, 'Unhandled top-level error')
  return c.json({ status: 'error', message: 'Internal server error' }, 500)
})

const port = parseInt(process.env.PORT ?? '3000', 10)

serve({ fetch: app.fetch, port }, (info) => {
  logger.info({ port: info.port }, 'Server started')
})