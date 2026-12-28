import { createHmac, timingSafeEqual } from 'node:crypto'

// This endpoint intentionally refuses message events until the shared local
// AI pipeline is migrated and the GOWA event payload is verified.
export default defineEventHandler(async (event) => {
  if (process.env.WHATSAPP_ENGINE !== 'gowa') throw createError({ statusCode: 404 })
  const secret = process.env.GOWA_WEBHOOK_SECRET
  if (!secret) throw createError({ statusCode: 503, statusMessage: 'GOWA webhook secret missing' })
  const body = await readRawBody(event)
  const signature = getHeader(event, 'x-hub-signature-256')
  if (!body || !signature?.startsWith('sha256=')) throw createError({ statusCode: 401 })
  const digest = createHmac('sha256', secret).update(body).digest()
  const received = Buffer.from(signature.slice(7), 'hex')
  if (received.length !== digest.length || !timingSafeEqual(received, digest)) throw createError({ statusCode: 401 })
  // A 503 retains retry semantics, preventing silent loss of incoming customer messages.
  throw createError({ statusCode: 503, statusMessage: 'GOWA event processing not yet enabled' })
})
