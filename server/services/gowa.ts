import { Buffer } from 'node:buffer'

function config() {
  const base = process.env.GOWA_BASE_URL || 'http://127.0.0.1:3001'
  const parsed = new URL(base)
  if (parsed.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error('GOWA must be accessed through localhost only')
  }
  return {
    base: parsed.origin,
    user: process.env.GOWA_BASIC_USER || 'echatbot',
    password: process.env.GOWA_BASIC_PASSWORD || '',
    device: process.env.GOWA_DEVICE_ID || '',
  }
}
async function request<T>(path: string, options: { method?: string, body?: unknown } = {}): Promise<T> {
  const c = config()
  if (!c.password) throw new Error('GOWA password is missing')
  return await $fetch<T>(c.base + path, {
    method: (options.method || 'GET') as 'GET' | 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(c.user + ':' + c.password).toString('base64'),
      ...(c.device ? { 'X-Device-Id': c.device } : {}),
    },
    ...(options.body ? { body: options.body } : {}),
    timeout: 15000,
  })
}
export async function gowaStatus() {
  return request<unknown>('/app/info')
}
export async function gowaSendText(to: string, message: string) {
  return request<unknown>('/send/message', { method: 'POST', body: { phone: to, message } })
}
