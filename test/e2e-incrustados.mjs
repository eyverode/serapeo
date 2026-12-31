// Vídeos que el documento no enseña (iframe de otra web, componente cerrado) y la opción de bajar solo el audio, con la extensión real y el motor simulado.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-incrustados.mjs
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-incrustados-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: { width: 1280, height: 720 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const clip = await readFile(join(RAIZ, 'test', 'clip.mp4'))
  const paginas = {
    '/iframe': '<title>Artículo</title><h1>Artículo</h1><iframe src="https://reproductor.ajeno.net/v" width="640" height="360"></iframe>',
    '/cerrado': '<title>Componente</title><div id="c"></div><script>c.attachShadow({mode:"closed"}).innerHTML=\'<video src="https://cdn.ajeno.net/cerrado.mp4" preload="auto"></video>\'</script>',
    '/feed': '<title>Feed</title><main style="width:640px"><video width="640" height="600"></video></main><script>const m=new MediaSource;document.querySelector("video").src=URL.createObjectURL(m)</script>',
    '/v': '<video src="https://cdn.ajeno.net/dentro.mp4" preload="auto"></video>',
  }
  await ctx.route(/prueba\.net|ajeno\.net/, (r) => {
    const { pathname } = new URL(r.request().url())
    return pathname.endsWith('.mp4') ? r.fulfill({ contentType: 'video/mp4', body: clip }) : r.fulfill({ contentType: 'text/html; charset=utf-8', body: paginas[pathname] || '' })
  })
  const ID = new URL((ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker')).url()).host
  const pagina = await ctx.newPage(), panel = await ctx.newPage()
  await panel.setViewportSize({ width: 400, height: 760 })
  await pagina.goto('https://www.prueba.net/iframe')
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const tab = await panel.evaluate(async () => (await chrome.tabs.query({ url: 'https://www.prueba.net/*' }))[0].id)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  const abrir = async (ruta, listo) => {
    await pagina.goto(`https://www.prueba.net${ruta}`)
    await panel.evaluate(() => escanear(true))
    await panel.waitForFunction(listo, null, { timeout: 8000, polling: 200 })
  }
  await panel.evaluate(() => {
    window.__pedidos = []
    window.__adelantos = []
    puerto = null
    chrome.runtime.connectNative = () => {
      let oir
      return { disconnect() {}, onDisconnect: { addListener() {} }, onMessage: { addListener: (f) => { oir = f } }, postMessage(m) {
        if ('adelantar' in m) return void window.__adelantos.push(m.adelantar)
        if (m.preparar || m.revelar || m.capacidad) return
        window.__pedidos.push(m)
        setTimeout(() => oir(window.__falla ? { id: m.id, estado: 'error', error: 'x' } : { id: m.id, estado: 'listo', archivos: ['C:/v.m4a'] }), 20)
      } }
    }
    window.__chrome = 0
    chrome.downloads.download = async () => { window.__chrome++; throw new Error('no debía bajarlo Chrome') }
  })
  const ultimo = () => panel.evaluate(() => window.__pedidos.at(-1))

  await panel.evaluate(() => escanear(true))
  await panel.waitForFunction(() => datos?.items.some((i) => i.url.endsWith('/dentro.mp4')), null, { timeout: 8000 })
  assert.equal(await panel.locator('#grid-resto .tile, #grid-foco .tile').count(), 1, 'el vídeo del iframe sale en pantalla')
  await panel.click('#btn-elegir')
  await panel.click('#menu [data-v="video"]')
  await panel.click('#btn-bajar')
  await panel.waitForFunction(() => /1 vídeo en/.test(document.querySelector('#estado').textContent))
  assert.deepEqual((({ url, pagina, calidad }) => ({ url, pagina, calidad }))(await ultimo()), { url: 'https://cdn.ajeno.net/dentro.mp4', pagina: 'https://reproductor.ajeno.net/', calidad: '1080' }, 'se pide como lo pidió su reproductor')

  await abrir('/cerrado', () => datos.items.some((i) => i.url.endsWith('/cerrado.mp4')) && !datos.items.some((i) => i.url.endsWith('/dentro.mp4')))

  // Vídeo abierto en streaming: el botón de solo audio copia la pista sin convertir.
  await abrir('/feed', () => datos.items.some((i) => i.stream && i.foco))
  assert.ok(await panel.isVisible('#audio-btn'), 'sin haber sonado aún, se ofrece')
  if (process.argv.includes('--capturas')) await panel.screenshot({ path: join(RAIZ, 'test', 'panel-audio.png') })
  // El vídeo abierto se baja sin pulsar nada; al quitar el ajuste, se suelta.
  await panel.waitForFunction(() => window.__adelantos.at(-1), null, { timeout: 8000 })
  assert.equal(await panel.evaluate(() => JSON.stringify(window.__adelantos.at(-1)) === JSON.stringify(pedido(datos.items.find((i) => i.stream && i.foco), false))), true, 'se adelanta lo mismo que se pediría')
  await panel.evaluate(() => chrome.storage.local.set({ adelanto: false }))
  await panel.waitForFunction(() => window.__adelantos.at(-1) === null, null, { timeout: 8000 })
  await panel.click('#audio-btn')
  await panel.waitForFunction(() => /1 audio en/.test(document.querySelector('#estado').textContent))
  assert.deepEqual((({ modo, original, calidad }) => ({ modo, original, calidad }))(await ultimo()), { modo: 'audio', original: true, calidad: undefined })
  await panel.evaluate(() => { datos.items.find((i) => i.stream).mudo = true; const real = chrome.scripting.executeScript; chrome.scripting.executeScript = async (o) => { const r = await real.call(chrome.scripting, o); r[0].result.items.forEach((i) => { i.mudo = true }); return r } })
  await panel.evaluate(() => leer())
  assert.ok(!await panel.isVisible('#audio-btn'), 'un vídeo mudo no ofrece audio')

  // Con «Solo audio» como calidad, un fallo no acaba bajando el vídeo con Chrome.
  await panel.click('#calidad')
  await panel.click('#menu [data-v="audio"]')
  assert.equal(await panel.textContent('#calidad'), 'Solo audio')
  await panel.evaluate(async () => { window.__falla = true; await bajar([{ tipo: 'video', url: 'https://cdn.ajeno.net/dentro.mp4' }]) })
  assert.equal((await ultimo()).modo, 'audio')
  assert.equal(await panel.evaluate(() => window.__chrome), 0)
  assert.match(await panel.textContent('#estado'), /No se pudo/)
  console.log('Incrustados y audio OK')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true })
}
