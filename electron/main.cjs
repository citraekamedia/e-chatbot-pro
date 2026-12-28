'use strict'
const { app, BrowserWindow, dialog } = require('electron')
const { spawn } = require('node:child_process')
const path = require('node:path')
const fs = require('node:fs')
const net = require('node:net')
const { randomBytes } = require('node:crypto')

app.setAppUserModelId('id.citraekamedia.echatbotpro')
const PORT = 31640
const HOST = '127.0.0.1'
let window
let nuxtProcess
let gowaProcess

function reservePort(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(port, HOST, () => server.close(() => resolve()))
  })
}
function stopProcess(child) {
  if (!child || child.exitCode !== null) return
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true })
  else child.kill('SIGTERM')
}
function resolveResources() {
  return app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '..')
}
function spawnLocal(executable, args, env) {
  return spawn(executable, args, {
    env: { ...process.env, ...env }, windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}
function attachLogs(child, label) {
  child.stdout?.on('data', data => console.log('[' + label + ']', data.toString().trim()))
  child.stderr?.on('data', data => console.error('[' + label + ']', data.toString().trim()))
  child.on('error', error => console.error('[' + label + '] failed:', error.message))
}
async function waitFor(url, child, maxAttempts = 100) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (child.exitCode !== null) throw new Error('Local service exited before becoming ready')
    try { const res = await fetch(url, { signal: AbortSignal.timeout(1500) }); if (res.ok) return }
    catch {}
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error('Local service did not become ready')
}
async function start() {
  const root = resolveResources()
  const dataDir = app.getPath('userData')
  fs.mkdirSync(dataDir, { recursive: true })
  const gowaBinary = path.join(root, 'engine', process.platform === 'win32' ? 'gowa.exe' : 'gowa')
  const serverEntry = path.join(root, '.output', 'server', 'index.mjs')
  if (!fs.existsSync(serverEntry)) throw new Error('Nuxt production build (.output) not found. Run pnpm build:windows first.')
  if (!fs.existsSync(gowaBinary)) throw new Error('GOWA engine binary missing. See docs/WINDOWS.md.')

  await reservePort(PORT)
  await reservePort(3001)
  const gowaUser = 'echatbot'
  const gowaPassword = process.env.ECHATBOT_GOWA_PASSWORD || randomBytes(32).toString('hex')
  const env = {
    ECHATBOT_DESKTOP: '1', ECHATBOT_DATA_DIR: dataDir,
    SQLITE_PATH: path.join(dataDir, 'echatbot.sqlite'),
    WHATSAPP_ENGINE: 'gowa', GOWA_BASE_URL: 'http://127.0.0.1:3001',
    GOWA_BASIC_USER: gowaUser, GOWA_BASIC_PASSWORD: gowaPassword,
    NUXT_ADMIN_PASSWORD: process.env.NUXT_ADMIN_PASSWORD || randomBytes(24).toString('hex'),
    NUXT_SESSION_PASSWORD: process.env.NUXT_SESSION_PASSWORD || randomBytes(32).toString('hex'),
  }

  // GOWA REST runs only on loopback; its own persistent session storage lives in userData.
  // GOWA flags are version-sensitive: pin and validate the binary before shipping.
  gowaProcess = spawnLocal(gowaBinary, ['rest', '--port=3001'], {
    ...env, APP_PORT: '3001', APP_HOST: HOST,
    APP_BASIC_AUTH: gowaUser + ':' + gowaPassword,
    WHATSAPP_WEBHOOK: 'http://' + HOST + ':' + PORT + '/api/gowa/webhook',
    WHATSAPP_WEBHOOK_EVENTS: 'message',
    WHATSAPP_WEBHOOK_SECRET: process.env.GOWA_WEBHOOK_SECRET || gowaPassword,
    DB_URI: 'file:' + path.join(dataDir, 'gowa.db'),
  })
  attachLogs(gowaProcess, 'GOWA')
  nuxtProcess = spawnLocal(process.execPath, [serverEntry], {
    ...env,
    NODE_ENV: 'production', ELECTRON_RUN_AS_NODE: '1',
    NITRO_HOST: HOST, NITRO_PORT: String(PORT),
    GOWA_WEBHOOK_SECRET: process.env.GOWA_WEBHOOK_SECRET || gowaPassword,
  })
  attachLogs(nuxtProcess, 'Nuxt')
  await waitFor('http://' + HOST + ':' + PORT + '/api/health', nuxtProcess)
  window = new BrowserWindow({
    width: 1440, height: 900, minWidth: 960, minHeight: 640,
    title: 'E-Chatbot Pro', autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('http://' + HOST + ':' + PORT + '/')) event.preventDefault()
  })
  await window.loadURL('http://' + HOST + ':' + PORT + '/admin')
  window.show()
}
app.whenReady().then(() => start().catch(async error => {
  dialog.showErrorBox('E-Chatbot Pro gagal dijalankan', error.message)
  app.quit()
}))
app.on('window-all-closed', () => app.quit())
app.on('before-quit', () => { stopProcess(nuxtProcess); stopProcess(gowaProcess) })
