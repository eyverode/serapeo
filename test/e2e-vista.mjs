// El visor: una miniatura que lleva a un vídeo lo reproduce, y un motor antiguo nunca recibe un modo que no conoce (lo descargaría).
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-vista.mjs
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const [clip, png] = await Promise.all([readFile(join(RAIZ, 'test', 'clip.mp4')), readFile(join(RAIZ, 'extension/iconos', 'serapeo-128.png'))])
const web = createServer((q, r) => {
  const tipo = q.url.endsWith('.mp4') ? 'video/mp4' : q.url.endsWith('.png') ? 'image/png' : 'text/html'
  if (q.url === '/rota.mp4') { r.statusCode = 403; return r.end() }
  r.setHeader('content-type', tipo)
  r.end(tipo === 'video/mp4' ? clip : tipo === 'image/png' ? png : `<meta charset="utf-8"><title>Rejilla</title><style>img{width:200px;height:160px}</style>
    <a href="/ver/uno"><img src="/uno.png"><span>12:34</span></a><a href="/ver/dos"><img src="/dos.png"><span>5:10</span></a><a href="/texto"><img src="/foto.png"></a>`)
})
await new Promise((r) => web.listen(0, r))
const base = `http://localhost:${web.address().port}`
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-vista-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: { width: 1280, height: 720 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker')
  const ID = new URL(sw.url()).host
  const pagina = await ctx.newPage()
  await pagina.goto(base)
  const panel = await ctx.newPage()
  await panel.setViewportSize({ width: 400, height: 760 })
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const tab = await panel.evaluate(async () => (await chrome.tabs.query({ url: 'http://localhost/*' }))[0].id)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  await panel.locator('[data-f=todo]').click()
  await panel.waitForSelector('.tile')
  await panel.evaluate((base) => {
    window.__modos = []; window.__version = 5; window.__abiertas = 0
    MOTOR.abrir = () => { window.__abiertas++ }
    puerto = null
    chrome.runtime.connectNative = () => {
      let oir
      return { disconnect() {}, onDisconnect: { addListener() {} }, onMessage: { addListener: (f) => { oir = f } }, postMessage(m) {
        if (m.preparar || 'adelantar' in m) return
        if (!m.capacidad) window.__modos.push(m.modo + ' ' + new URL(m.url).pathname)
        setTimeout(() => oir({ id: m.id, estado: 'listo', ...(m.capacidad ? { version: window.__version } : { preview: base + (window.__modos.length === 1 ? '/rota.mp4' : '/a.mp4') }) }), 10)
      } }
    }
  }, base)
  const sobre = async (nombre) => { await panel.mouse.move(1, 1); await panel.locator(`.tile[title$="${nombre}"] .ver`).hover() }
  const modos = () => panel.evaluate(() => window.__modos)

  await sobre('/uno.png')
  await panel.waitForFunction(() => document.querySelector('.visor:popover-open video')?.currentTime > 0, null, { timeout: 5000 })
  assert.deepEqual(await modos(), ['vista-directa /ver/uno', 'vista-directa /ver/uno'], 'pide el vídeo al que lleva la miniatura, y otra dirección si la primera se rechaza')
  await panel.mouse.move(1, 1)
  await panel.waitForSelector('.visor:popover-open', { state: 'detached' }).catch(() => {})
  assert.equal(await panel.locator('.visor:popover-open').count(), 0, 'se cierra al salir')
  await sobre('/uno.png')
  await panel.waitForSelector('.visor:popover-open video')
  assert.equal((await modos()).length, 2, 'la segunda vez no vuelve a pedirlo')

  await panel.evaluate(() => { window.__version = 3 })
  await sobre('/dos.png')
  await panel.waitForSelector('.visor:popover-open img')
  await panel.waitForTimeout(400)
  assert.equal((await modos()).length, 2, 'un motor antiguo no recibe el pedido: se queda la imagen')

  await sobre('/foto.png')
  await panel.waitForSelector('.visor:popover-open img')
  const caja = await panel.locator('.visor').boundingBox()
  assert.ok(caja.x >= 0 && caja.y >= 0 && caja.x + caja.width <= 400 && caja.y + caja.height <= 760, 'cabe en el panel')
  assert.equal((await modos()).length, 2, 'una imagen que lleva a un texto no pide vídeo')
  assert.equal(await panel.evaluate(() => window.__abiertas), 0, 'mirar no abre el instalador del motor')
  console.log('Vista OK')
} finally {
  await ctx.close()
  web.close()
  await rm(perfil, { recursive: true, force: true })
}
