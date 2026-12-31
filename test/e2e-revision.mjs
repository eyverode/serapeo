// Lo que podía dejar la página del usuario tocada o una descarga sin fin, con la edición de la tienda.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> [CASO=<parte del nombre>] node test/e2e-revision.mjs
import assert from 'node:assert/strict'
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { paraTienda } from '../tienda.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const ZIP = createRequire(import.meta.url)('../extension/zip.js'), png = await readFile(join(RAIZ, 'extension/iconos/serapeo-128.png')), clip = await readFile(join(RAIZ, 'test/clip.mp4'))
const WEB = 'https://www.caja.prueba.net', YT = 'https://i.ytimg.com/vi/abc/hq720.jpg'
const portada = `<!doctype html><title>Caja</title><style>body{margin:0}section{height:1500px}header{position:fixed;top:0;left:0;right:0;height:50px;background:#00f;z-index:9}
  #bloque{position:absolute;top:calc(50vh - 100px);left:calc(50vw - 150px);width:300px;height:200px;overflow:auto;background:#fff}</style>
  <header></header><main><section style="background:#f00"><img src="/directo.jpg" width="200" height="200"><img src="${YT}" width="200" height="200"><video id="v" width="200" height="100"></video><div id="bloque"><div style="height:3000px"></div></div></section>
  <section style="background:#0f0"></section><section style="background:#0ff"><video id="entrada" src="/clip.mp4" muted width="300" height="200"></video></section></main>
  <script>new IntersectionObserver(([e]) => { if (e.isIntersecting) { entrada.currentTime = 0; entrada.playbackRate = 0.5; entrada.play() } else entrada.pause() }).observe(entrada)</script>`

// Archivos grandes generados al vuelo: cada trozo lleva el número de archivo y el suyo, así que perder o cambiar uno cambia el CRC.
const GRANDES = 6, TROZO = 262144, TROZOS = 480 // 120 MB cada uno
const crcDe = (f) => { const t = new Uint8Array(TROZO); let crc = 0; for (let k = 0; k < TROZOS; k++) { t.set([f, k >> 8, k & 255]); crc = ZIP.crc32(crc, t) } return crc }
const temporal = await mkdtemp(join(tmpdir(), 'serapeo-revision-')), ext = join(temporal, 'ext')
for (const f of await readdir(join(RAIZ, 'extension'))) if (/\.(js|css|html|json)$/.test(f)) await cp(join(RAIZ, 'extension', f), join(ext, f))
for (const d of ['fonts', 'iconos']) await cp(join(RAIZ, 'extension', d), join(ext, d), { recursive: true })
for (const f of ['manifest.json', 'medios.js', 'panel.html']) await writeFile(join(ext, f), paraTienda(f, await readFile(join(RAIZ, 'extension', f))))

let pasados = 0
const fallos = [], caso = async (nombre, f) => { if (!nombre.includes(process.env.CASO || '')) return; pasados++; try { await f(); console.log('bien ·', nombre) } catch (e) { fallos.push(nombre); console.log('MAL ·', nombre, '·', e.message.split('\n').slice(0, 6).join(' ')) } }
const ctx = await chromium.launchPersistentContext(join(temporal, 'perfil'), {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: null,
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  await ctx.route(/caja\.prueba\.net|ytimg\.com|youtube\.com/, (r) => {
    const u = new URL(r.request().url())
    if (u.pathname === '/salta') return r.fulfill({ contentType: 'text/html', body: "<script>location.replace('https://www.youtube.com/watch?v=abc')</script>" })
    if (u.pathname === '/pesada') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><title>Pesada</title>${Array.from({ length: GRANDES }, (_, f) => `<video src="/grande-${f + 1}.mp4" preload="none" width="200" height="100"></video>`).join('')}` })
    if (u.pathname === '/clip.mp4' || u.pathname.startsWith('/grande-')) return r.fulfill({ contentType: 'video/mp4', body: clip })
    if (u.pathname.endsWith('.jpg')) return r.fulfill({ contentType: 'image/png', body: png })
    return r.fulfill({ contentType: 'text/html', body: u.pathname === '/' && u.href.startsWith(WEB) ? portada : '<title>YouTube</title><p>vídeo' })
  })
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 30000 }), ID = new URL(sw.url()).host
  const preparar = (p) => p.evaluate(() => {
    window.__zips = []; chrome.downloads.search = async () => [{ state: 'complete', bytesReceived: 1, totalBytes: 1, filename: 'x' }]
    chrome.downloads.download = async ({ url: u, filename: nombre }) => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); window.__zips.push([nombre, btoa(s)]); return 1 }
  })
  const pagina = await ctx.newPage()
  await pagina.goto(`${WEB}/`)
  const panel = await ctx.newPage()
  panel.on('pageerror', (e) => console.log('panel:', e.message))
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({ url: `${u}/*` }))[0].id, WEB)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  await panel.waitForFunction(() => datos)
  await preparar(panel)
  await pagina.bringToFront()
  const comoEstaba = async () => assert.deepEqual(await pagina.evaluate(() => [scrollY, document.querySelector('header').getAttribute('style'), v.getAttribute('style')]), [0, null, null], 'la página queda como estaba')

  await caso('nada de YouTube en el panel', async () => {
    const urls = await panel.evaluate(() => datos.items.flatMap((i) => [i.url, i.vista]))
    assert.ok(urls.some((u) => u.includes('/directo.jpg'))); assert.ok(!urls.some((u) => u.includes('ytimg')), urls.join())
  })
  await caso('la página entera, aunque haya una caja con scroll en el centro, y con «Cargar más» en marcha', async () => {
    const alto = await pagina.evaluate(() => document.documentElement.scrollHeight * devicePixelRatio)
    const { h, moviendose } = await panel.evaluate(async (id) => {
      const real = chrome.tabs.captureVisibleTab.bind(chrome.tabs), moviendose = []
      chrome.tabs.captureVisibleTab = async (...a) => { moviendose.push((await chrome.scripting.executeScript({ target: { tabId: id }, func: () => COSECHA.recorriendo }))[0].result); return real(...a) }
      await chrome.scripting.executeScript({ target: { tabId: id }, func: () => { void COSECHA.recorrer({}) } })
      await capturar('png')
      chrome.tabs.captureVisibleTab = real
      const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${window.__zips.at(-1)[1]}`)).blob())
      return { h: i.height, moviendose }
    }, tab)
    assert.equal(h, Math.round(alto)); assert.ok(moviendose.length && !moviendose.includes(true), 'la página se movía durante la captura')
    await comoEstaba()
  })
  await caso('un vídeo de entrada se fotografía cuando ha terminado', async () => {
    const vistos = await panel.evaluate(async (id) => {
      const real = chrome.tabs.captureVisibleTab, vistos = []
      chrome.tabs.captureVisibleTab = async (...a) => { vistos.push((await chrome.scripting.executeScript({ target: { tabId: id }, func: () => { const v = document.querySelector('#entrada'), r = v.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 ? v.ended : null } }))[0].result); return real.apply(chrome.tabs, a) }
      await capturar('png')
      chrome.tabs.captureVisibleTab = real
      return vistos.filter((x) => x !== null)
    }, tab)
    assert.ok(vistos.length && vistos.every(Boolean), vistos.join())
  })
  await caso('parar y volver a pulsar no lanza otra captura', async () => {
    const r = await panel.evaluate(async () => {
      const b = document.querySelector('#btn-capturar'), una = capturar('png')
      while (!/^Capturando/.test(document.querySelector('#estado').textContent)) await new Promise((r) => setTimeout(r, 20))
      b.click(); const texto = b.textContent; b.click()
      const menuAbierto = menu.matches(':popover-open')
      await una
      return { texto, menuAbierto, fin: document.querySelector('#estado').textContent, despues: b.textContent }
    })
    assert.deepEqual(r, { texto: 'Parar', menuAbierto: false, fin: 'Captura cancelada.', despues: 'Capturar' })
    await comoEstaba()
  })
  await caso('cambiar de pestaña con los vídeos ocultos los devuelve', async () => {
    const aviso = await panel.evaluate(async (id) => {
      const real = chrome.tabs.captureVisibleTab, get = chrome.tabs.get.bind(chrome.tabs)
      const oculto = async () => (await chrome.scripting.executeScript({ target: { tabId: id }, func: () => document.querySelector('#v').style.visibility === 'hidden' }))[0].result
      chrome.tabs.captureVisibleTab = async () => { throw new Error('Failed to capture tab: image readback failed') }
      chrome.tabs.get = async (n) => ({ ...await get(n), active: !await oculto() })
      await capturar('png')
      chrome.tabs.captureVisibleTab = real; chrome.tabs.get = get
      return document.querySelector('#estado').textContent
    }, tab)
    assert.match(aviso, /cambió de pestaña/)
    await comoEstaba()
  })

  const abrirSitio = async (ruta, sinFin, antes) => {
    const p = await ctx.newPage()
    await p.goto(`chrome-extension://${ID}/sitio.html?url=${encodeURIComponent(WEB + ruta)}`)
    await preparar(p)
    if (antes) await p.evaluate(...antes)
    await p.evaluate((sinFin) => {
      if (typeof SIN_FIN !== 'undefined') SIN_FIN = sinFin
      const real = window.fetch // una cámara: manda trozos sin parar y sin decir cuánto pesa
      window.fetch = (u, o) => String(u).includes('/directo.jpg') ? Promise.resolve(new Response(new ReadableStream({ start(c) { o.signal.addEventListener('abort', () => { try { c.error(new Error('abortada')) } catch {} }) }, async pull(c) { await new Promise((r) => setTimeout(r, 100)); try { c.enqueue(new Uint8Array(1000)) } catch {} } }), { headers: { 'content-type': 'image/jpeg' } })) : real(u, o)
      document.querySelector('[name=tope][value="1"]').checked = true
      document.querySelector('#empezar').click()
    }, sinFin)
    return p
  }
  const acaba = (p, ms) => p.waitForFunction(() => /^(Listo|Parado|Se interr)/.test(document.querySelector('#estado').textContent), null, { timeout: ms, polling: 100 })
  await caso('un directo no deja el sitio sin acabar, y el ZIP no lleva nada de YouTube', async () => {
    const p = await abrirSitio('/', 1500)
    try {
      await acaba(p, 45000) // con el equipo cargado pasa de 20 s; sin el corte del directo serían más de 60
      const [[, b]] = await p.evaluate(() => window.__zips), dentro = await ZIP.leer(new Blob([Buffer.from(b, 'base64')]))
      const indice = JSON.parse(await (await dentro.find((a) => a.nombre === 'contenido.json').abrir()).text())
      assert.ok(!/ytimg/.test(JSON.stringify(indice)), JSON.stringify(indice)); assert.ok(indice.fallos.some((u) => u.includes('directo')), JSON.stringify(indice.fallos))
    } finally { await p.close() }
  })
  await caso('«Parar» corta la descarga en curso', async () => {
    const p = await abrirSitio('/', 60000)
    try { await p.waitForFunction(() => /Descargando/.test(document.querySelector('#paginas').textContent), null, { timeout: 20000, polling: 100 }); await p.click('#parar'); await acaba(p, 4000) } finally { await p.close() }
  })
  await caso('una dirección que salta a YouTube no se guarda', async () => {
    const p = await abrirSitio('/salta', 1500)
    try { await acaba(p, 20000); assert.match(await p.textContent('#paginas'), /no descarga de este sitio/); assert.equal((await p.evaluate(() => window.__zips)).length, 0) } finally { await p.close() }
  })
  const servir = ([TROZO, TROZOS]) => {
    // Lo que la pestaña retiene de cada archivo: lo entregado por la red menos lo que ya ha pasado a un Blob.
    const de = new WeakMap(), retenido = {}, real = window.fetch
    window.__maximo = 0; window.__dentro = []
    window.Blob = new Proxy(Blob, { construct(B, a, N) { for (const t of a[0] || []) if (de.has(t)) { retenido[de.get(t)] -= t.byteLength; de.delete(t) } return Reflect.construct(B, a, N) } })
    window.fetch = (u, o) => {
      const f = Number(/\/grande-(\d)\.mp4$/.exec(u)?.[1])
      if (!f) return real(u, o)
      let k = 0
      retenido[f] = 0
      return Promise.resolve(new Response(new ReadableStream({ async pull(c) {
        if (k === TROZOS) return c.close()
        if (k % 8 === 0) await new Promise((r) => setTimeout(r))
        const t = new Uint8Array(TROZO); t.set([f, k >> 8, k & 255]); k++
        de.set(t, f); window.__maximo = Math.max(window.__maximo, retenido[f] += TROZO); c.enqueue(t)
      } }), { headers: { 'content-type': 'video/mp4', 'content-length': String(TROZO * TROZOS) } }))
    }
    // El ZIP se comprueba aquí mismo y por trozos: no cabe entero en un texto para sacarlo de la página.
    chrome.downloads.download = async ({ url }) => {
      for (const a of await ZIP.leer(await (await real(url)).blob())) {
        if (!/grande-\d\.mp4$/.test(a.nombre)) continue
        let crc = 0, tam = 0
        for await (const t of (await a.abrir()).stream()) { crc = ZIP.crc32(crc, t); tam += t.length }
        window.__dentro.push({ f: Number(a.nombre.match(/(\d)\.mp4$/)[1]), tam, crc, anotado: a.crc })
      }
      return 1
    }
  }
  const enteros = async (p) => {
    const { maximo, dentro } = await p.evaluate(() => ({ maximo: window.__maximo, dentro: window.__dentro.sort((a, b) => a.f - b.f) }))
    assert.deepEqual(dentro, Array.from({ length: GRANDES }, (_, n) => { const crc = crcDe(n + 1); return { f: n + 1, tam: TROZO * TROZOS, crc, anotado: crc } }))
    assert.ok(maximo <= 9 * 1048576, `de un archivo llegaron a juntarse ${maximo / 1048576} MB en la pestaña`)
  }
  await caso('los archivos grandes no se juntan en la memoria de la pestaña y llegan enteros al ZIP', async () => {
    const p = await abrirSitio('/pesada', 1500, [servir, [TROZO, TROZOS]])
    try { await acaba(p, 120000); await enteros(p) } finally { await p.close() }
  })
  await caso('ni en la del panel, al elegir varios', async () => {
    const p = await ctx.newPage()
    try {
      await p.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
      await p.waitForFunction(() => datos)
      await preparar(p)
      await p.evaluate(servir, [TROZO, TROZOS])
      await p.evaluate(([web, n]) => varios(Array.from({ length: n }, (_, f) => ({ tipo: 'video', url: `${web}/grande-${f + 1}.mp4` })), 'Serapeo/prueba', { avance() {} }, 'prueba'), [WEB, GRANDES])
      await enteros(p)
    } finally { await p.close() }
  })
  assert.deepEqual(fallos, [])
  assert.ok(pasados, `ningún caso contiene «${process.env.CASO}»`)
  console.log('E2E REVISIÓN OK')
} finally {
  await ctx.close()
  await rm(temporal, { recursive: true, force: true }).catch(() => {})
}
