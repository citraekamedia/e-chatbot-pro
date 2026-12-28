import { gowaStatus } from '../../services/gowa'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  if (process.env.WHATSAPP_ENGINE !== 'gowa') {
    throw createError({ statusCode: 503, statusMessage: 'GOWA is not enabled' })
  }
  try { return await gowaStatus() }
  catch { throw createError({ statusCode: 503, statusMessage: 'GOWA is not responding' }) }
})
