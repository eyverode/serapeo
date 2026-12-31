// Captura de página completa y sitio entero, con una web simulada: menú, sección anclada con fotogramas, fondos y carga perezosa.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-sitio.mjs [carpeta de resultados]
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), requerir = createRequire(import.meta.url)
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const ZIP = requerir('../extension/zip.js'), png = await readFile(join(RAIZ, 'extension/iconos/serapeo-128.png')), clip = await readFile(join(RAIZ, 'test/clip.mp4'))
const WEB = 'https://www.marca.prueba.net'
const portada = `<!doctype html><title>Marca</title><style>body{margin:0}section{height:900px}header{position:fixed;top:0;left:0;right:0;height:50px;background:#00f;z-index:9}
  #uno{background:#f00}#dos{height:4000px;background:#0f0}.escenario{position:sticky;top:0;height:100vh;background:#ff0}#tres{background:#0ff url(/img/fondo.png) no-repeat}@font-face{font-family:F;src:url(/letra.woff2)}h9{position:absolute;font-family:F}</style><h9>.</h9>
  <header><nav><a href="/mac/">Mac</a><a href="/ipad/">iPad</a><a href="/logout">Salir</a></nav></header>
  <main><section id="uno"><picture><source media="(max-width:600px)" srcset="/img/movil.png, /img/movil2.png 2x"><img src="/img/hero.png" srcset="/img/hero.png, /img/hero2.png 2x" width="300" height="300"></picture></section>
  <section id="dos"><div class="escenario" id="giro"><canvas width="50" height="50"></canvas><p id="letrero">Hola</p><p>Quieto</p><video id="barrido" muted width="100"></video></div></section>
  <section id="tres"><img loading="lazy" src="/img/abajo.png" width="200" height="200"><video src="/clip.mp4" width="200" muted></video></section></main>
  <footer><a href="/legal/">Legal</a></footer>
  <script>for (let n = 0; n < 24; n += 2) fetch('/anim/giro/' + String(n).padStart(4, '0') + '.jpg'); fetch('/anim/giro/0023.jpg'); fetch('/anim/logo.json'); fetch('/datos.json'); addEventListener('scroll', () => { letrero.style.opacity = scrollY / 6000; if (barrido.duration) barrido.currentTime = barrido.duration * Math.min(1, scrollY / 6000) })
  fetch('/barrido-largo.mp4').then((r) => r.blob()).then((b) => { barrido.src = URL.createObjectURL(b) })</script>`
const otra = (t) => `<!doctype html><title>${t}</title><style>body{margin:0}</style><div id="caja" style="height:100vh;overflow-y:auto"><section style="height:1500px;background:#808"><h2>${t}</h2><img src="/img/${t}.png" width="300" height="300"></section><section style="height:700px;background:#088"></section></div>`

const perfil = await mkdtemp(join(tmpdir(), 'serapeo-sitio-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: null,
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  await ctx.route(`${WEB}/**`, (r) => {
    const p = new URL(r.request().url()).pathname
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: portada })
    if (/^\/(mac|ipad|legal)\/$/.test(p)) return r.fulfill({ contentType: 'text/html', body: otra(p.slice(1, -1)) })
    if (p === '/clip.mp4' || p === '/barrido-largo.mp4') return r.fulfill({ contentType: 'video/mp4', body: clip })
    if (p === '/letra.woff2') return r.request().headers().referer?.startsWith(WEB) ? r.fulfill({ contentType: 'font/woff2', body: png }) : r.fulfill({ status: 403, body: '' }) // solo para su página, como la de Apple
    if (p === '/anim/logo.json') return r.fulfill({ json: { v: '5.7.4', fr: 60, ip: 0, op: 120, w: 500, h: 500, nm: 'logotipo de la marca', layers: [{ ty: 4, nm: 'forma', ks: {} }] } })
    if (p === '/datos.json') return r.fulfill({ json: { nada: 'x'.repeat(200) } })
    if (/^\/(img|anim)\//.test(p)) return r.fulfill({ contentType: p.endsWith('.jpg') ? 'image/jpeg' : 'image/png', body: png })
    return r.fulfill({ status: 404, body: '' })
  })
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 }), ID = new URL(sw.url()).host
  const recoger = (p) => p.evaluate(() => { window.__zips = []; chrome.downloads.search = async () => [{ state: 'complete', bytesReceived: 1, totalBytes: 1, filename: 'x' }]; chrome.downloads.download = async ({ url: u, filename: nombre }) => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); window.__zips.push([nombre, btoa(s)]); return 1 } })

  // 1 · Una página desde el panel: la captura mide lo que la página y la cabecera fija sale una sola vez.
  const pagina = await ctx.newPage()
  await pagina.goto(`${WEB}/`)
  const medidas = await pagina.evaluate(() => ({ w: innerWidth, h: document.documentElement.scrollHeight, d: devicePixelRatio }))
  const panel = await ctx.newPage()
  panel.on('pageerror', (e) => console.log('panel:', e.message))
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({ url: `${u}/*` }))[0].id, WEB)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  await panel.waitForFunction(() => datos)
  await recoger(panel)
  await pagina.bringToFront()
  await panel.evaluate(() => capturar('png'))
  assert.match(await panel.textContent('#estado'), /^Captura guardada en Descargas\/Serapeo\/marca\.prueba\.net\.$/)
  const [nombre, b64] = (await panel.evaluate(() => window.__zips))[0]
  assert.equal(nombre, 'Serapeo/marca.prueba.net/marca.prueba.net.png')
  const color = (b, puntos) => panel.evaluate(async ([b, puntos]) => {
    const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${b}`)).blob()), x = new OffscreenCanvas(i.width, i.height).getContext('2d'); x.drawImage(i, 0, 0)
    return { w: i.width, h: i.height, puntos: puntos.map(([px, py]) => [...x.getImageData(px, py, 1, 1).data].slice(0, 3).join()) }
  }, [b, puntos])
  const { w, h, d } = medidas, foto = await color(b64, [[w - 50, 20], [w - 50, 700], [w - 50, 930], [w - 50, 1800], [w - 50, 5700]].map((p) => p.map((v) => Math.round(v * d))))
  assert.deepEqual([foto.w, foto.h], [Math.round(w * d), Math.round(h * d)])
  assert.deepEqual(foto.puntos, ['0,0,255', '255,0,0', '255,255,0', '255,255,0', '0,255,255'], 'cabecera, uno, escenario, escenario y tres')
  assert.deepEqual(await pagina.evaluate(() => [scrollY, document.querySelector('header').getAttribute('style')]), [0, null], 'la página queda como estaba')
  if (process.argv[2]) await writeFile(join(process.argv[2], 'captura.png'), Buffer.from(b64, 'base64'))

  // 1b · Chrome no logra leer una zona: se reintenta, y si no hay manera se señala y la captura sigue.
  const conFallo = async (modo) => {
    await pagina.bringToFront()
    await panel.evaluate(async ([modo, id]) => {
      window.__zips.length = 0
      const real = window.__real ||= chrome.tabs.captureVisibleTab.bind(chrome.tabs)
      let fallos = 0
      chrome.tabs.captureVisibleTab = async (...a) => {
        const [{ result: [y, video] }] = await chrome.scripting.executeScript({ target: { tabId: id }, func: () => [scrollY, getComputedStyle(document.querySelector('#barrido')).visibility] })
        const mal = modo === 'pasajero' ? fallos++ < 2 : y > 1500 && y < 3000 && (modo === 'total' || video !== 'hidden')
        if (mal) throw new Error('Failed to capture tab: image readback failed')
        return real(...a)
      }
      await capturar('png')
    }, [modo, tab])
    const [[, b]] = await panel.evaluate(() => window.__zips), aviso = await panel.textContent('#estado')
    if (process.argv[2]) await writeFile(join(process.argv[2], `captura-${modo}.png`), Buffer.from(b, 'base64'))
    // Un punto liso del tramo que falla, y otros de antes y de después.
    const c = await color(b, [[w - 50, 700], [w - 50, 5700]].map((p) => p.map((v) => Math.round(v * d))))
    assert.deepEqual([c.w, c.h], [Math.round(w * d), Math.round(h * d)]); assert.deepEqual(c.puntos, ['255,0,0', '0,255,255'], `${modo}: el resto sale entero`)
    return [aviso, await panel.evaluate(async (b) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${b}`)).blob()), x = new OffscreenCanvas(i.width, i.height).getContext('2d'); x.drawImage(i, 0, 0); const p = x.getImageData(0, 0, i.width, i.height).data; let n = 0; for (let k = 0; k < p.length; k += 4) if (p[k] === 11 && p[k + 1] === 19 && p[k + 2] === 51) n++; return n }, b)]
  }
  const [a1, n1] = await conFallo('pasajero'), [a2, n2] = await conFallo('video'), [a3, n3] = await conFallo('total')
  assert.ok(!/señalado/.test(a1), `si es pasajero no queda marca: ${a1} ${n1}`)
  for (const [a, n] of [[a2, n2], [a3, n3]]) assert.ok(/^Captura guardada.*señalado en ella\.$/.test(a) && n > n1 + 5000, `${a} ${n}`)
  assert.equal(await pagina.evaluate(() => document.querySelector('#barrido').getAttribute('style')), null, 'lo ocultado vuelve')

  // 2 · El sitio: portada, menú y pie, sin la dirección que cierra la sesión; un ZIP por página.
  const sitio = await ctx.newPage()
  sitio.on('pageerror', (e) => console.log('sitio:', e.message))
  await sitio.goto(`chrome-extension://${ID}/sitio.html?url=${encodeURIComponent(WEB)}`)
  await recoger(sitio)
  if (process.argv[2]) await sitio.screenshot({ path: join(process.argv[2], 'sitio.png') })
  await sitio.click('#empezar')
  await sitio.waitForFunction(() => /^(Listo|Se interr)/.test(document.querySelector('#estado').textContent), null, { timeout: 90000, polling: 300 }).catch(() => {})
  console.log(await sitio.textContent('#estado'), '|', (await sitio.locator('#paginas li').allTextContents()).join(' | '))
  const zips = await sitio.evaluate(() => window.__zips)
  assert.deepEqual(zips.map(([n]) => n).sort(), ['01-marca.prueba.net', '02-marca.prueba.net-mac', '03-marca.prueba.net-ipad', '04-marca.prueba.net-legal'].map((n) => `Serapeo/marca.prueba.net/${n}.zip`))
  const uno = await ZIP.leer(new Blob([Buffer.from(zips.find(([n]) => n.includes('/01-'))[1], 'base64')])), nombres = uno.map((a) => a.nombre)
  if (process.argv[2]) console.log(nombres.join('\n'))
  for (const n of ['captura.png', 'secciones/01-uno/captura.jpg', 'secciones/01-uno/hero2.png', 'secciones/03-tres/fondo.png', 'secciones/03-tres/abajo.png', 'secciones/03-tres/clip.mp4', 'lottie/logo.json', 'fuentes/letra.woff2', 'codigo/pagina.html',
    'scrollytelling/escena-01-giro/toma-12.jpg', 'scrollytelling/escena-01-giro/datos.json', 'contenido.json']) assert.ok(nombres.includes(n), n)
  assert.ok(!nombres.includes('secciones/01-uno/hero.png'), 'de dos tamaños de una imagen, solo el grande')
  assert.ok(!nombres.some((n) => /movil|datos\.json$/.test(n) && !/escena/.test(n)), 'ni la versión móvil ni datos sueltos')
  const cuadros = nombres.filter((n) => /secuencia-01-anim-giro\/\d{4}\.jpg$/.test(n))
  assert.equal(cuadros.length, 24, 'los 24 fotogramas, aunque la web solo cargó 13')
  const texto = async (n) => (await uno.find((a) => a.nombre === n).abrir()).text()
  const datos = JSON.parse(await texto('scrollytelling/escena-01-giro/datos.json'))
  assert.equal(datos.tipo, 'sticky'); assert.equal(datos.inicio, 900); assert.equal(datos.lienzos, 1); assert.equal(datos.fin, 900 + 4000 - datos.altoVisible)
  assert.deepEqual(datos.movimiento.elementos.map((x) => x.elemento), ['#letrero'], 'solo lo que se mueve')
  const [v] = datos.movimiento.videos
  assert.equal(v.conScroll, true); assert.equal(v.archivo, 'otros/barrido-largo.mp4'); assert.ok(nombres.includes(v.archivo)); assert.match(await texto('scrollytelling/escena-01-giro/ver.html'), /currentTime = avance/)
  const op = datos.movimiento.elementos[0].opacity.map(Number)
  assert.equal(op.length, 12); assert.ok(op.every((v, n) => !n || v > op[n - 1]) && Math.abs(op[0] - 0.15) < 0.01, op.join())
  assert.match(await texto('scrollytelling/secuencia-01-anim-giro/ver.html'), /"0024\.jpg"/)
  assert.deepEqual(JSON.parse(await texto('contenido.json')).fallos, [])
  assert.equal(ctx.pages().filter((p) => !p.url().endsWith('/instalar.html')).length, 4, 'la ventana de trabajo se cierra')
  console.log('E2E SITIO OK')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
