// Punta a punta del lote: una galería infinita que quita del documento lo que sale de pantalla (como cosmos.so) y un
// perfil de red social con sus cifras. Todo simulado, con la extensión de verdad cargada en Edge.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-lote.mjs [--capturas]
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const png = await readFile(join(RAIZ, 'extension/iconos', 'serapeo-128.png'))
const TOTAL = 120
const galeria = `<!doctype html><title>Galería</title><style>body{margin:0}#c{position:relative}.t{position:absolute;width:280px;height:280px}.t img{width:280px;height:240px;display:block}</style><div id="c"></div><script>
  const T = ${TOTAL}, c = document.getElementById('c'); let cargadas = 24
  function ver() {
    if (scrollY + innerHeight > c.offsetHeight - 400 && cargadas < T) cargadas += 24
    c.style.height = Math.ceil(cargadas / 4) * 300 + 'px'
    const a = Math.max(0, Math.floor((scrollY - 300) / 300) * 4), b = Math.min(cargadas, Math.ceil((scrollY + innerHeight + 300) / 300) * 4)
    for (const t of [...c.children]) if (t.dataset.n < a || t.dataset.n >= b) t.remove()
    for (let n = a; n < b; n++) if (!c.querySelector('[data-n="' + n + '"]')) {
      const t = document.createElement('div'); t.className = 't'; t.dataset.n = n; t.style.cssText = 'left:' + n % 4 * 300 + 'px;top:' + Math.floor(n / 4) * 300 + 'px'
      t.innerHTML = '<a href="/e/' + n + '"><img src="https://cdn.cosmos.so/id-' + n + '?format=webp&w=400"></a><span class="like-count">' + (n * 37 % 101 + 1) + '</span><time datetime="' + new Date(Date.now() - n * 864e5).toISOString() + '"></time>'
      c.append(t)
    }
  }
  addEventListener('scroll', ver); ver()
</script>`
const post = (n) => ({ code: `POST${String(n).padStart(3, '0')}`, like_count: n * 10, play_count: n === 3 ? 90000 : n * 100, taken_at: 1766000000 + n * 1000, media_type: n === 3 ? 2 : 1,
  ...(n === 3 && { video_versions: [{ width: 1080, url: 'https://cdn.prueba.net/clip.mp4' }] }),
  image_versions2: { candidates: [{ width: 320, url: `https://cdn.prueba.net/p${n}-320.jpg` }, { width: 1440, height: 1440, url: `https://cdn.prueba.net/p${n}-1440.jpg` }] } })
const perfilRed = `<!doctype html><title>Perfil</title><div id="r"></div><script>
  fetch('/graphql/query', { method: 'POST' }).then((r) => r.json()).then((d) => { for (const { code } of d.posts) document.getElementById('r').innerHTML += '<a href="/usuario/p/' + code + '/"><img width="300" height="300" src="https://cdn.prueba.net/' + code + '-320.jpg"></a>' })
</script>`

const perfil = await mkdtemp(join(tmpdir(), 'serapeo-lote-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1280, height: 720 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const pedidas = []
  await ctx.route('https://galeria.prueba.net/**', (r) => r.fulfill({ contentType: 'text/html', body: galeria }))
  await ctx.route('https://www.instagram.com/**', (r) => (r.request().url().includes('graphql') ? r.fulfill({ json: { posts: [1, 2, 3, 4, 5].map(post) } }) : r.fulfill({ contentType: 'text/html', body: perfilRed })))
  await ctx.route('https://cdn.prueba.net/**', (r) => r.fulfill({ contentType: r.request().url().endsWith('.mp4') ? 'video/mp4' : 'image/png', body: png }))
  await ctx.route('https://cdn.cosmos.so/**', (r) => {
    const u = new URL(r.request().url()), n = Number(u.pathname.split('-')[1])
    pedidas.push(u.href)
    if (u.search) return r.fulfill({ contentType: 'image/webp', body: png })
    if (n === 7) return r.fulfill({ status: 404, contentType: 'text/html', body: 'no' }) // sin original: vale la copia
    return r.fulfill({ contentType: n % 3 ? 'image/jpeg' : 'image/png', body: png })
  })
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker')
  const ID = new URL(sw.url()).host
  const abrir = async (url) => {
    const pagina = await ctx.newPage()
    await pagina.goto(url)
    const panel = await ctx.newPage()
    panel.setDefaultTimeout(15000)
    await panel.setViewportSize({ width: 400, height: 760 })
    await panel.goto(`chrome-extension://${ID}/panel.html`)
    const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({ url: `${new URL(u).origin}/*` }))[0].id, url)
    await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
    await panel.waitForFunction(() => datos)
    return { pagina, panel }
  }
  const menu = async (panel, boton, v) => { await panel.evaluate(() => afinar(true)); await panel.click(boton); await panel.click(`#menu [data-v="${v}"]`) }

  // 1 · La página baja sola y se queda con todo, aunque la galería quite del documento lo que sale de pantalla.
  const { pagina, panel } = await abrir('https://galeria.prueba.net/')
  await panel.click('#filtros [data-f="todo"]')
  assert.ok(await panel.evaluate(() => datos.items.length) < TOTAL, 'al abrir solo está lo primero')
  await pagina.bringToFront()
  // Primero solo 50: para en cuanto las tiene. Luego, toda: sigue desde donde se quedó.
  await panel.evaluate(() => { document.querySelector('#btn-recorrer').click(); document.querySelector('#menu [data-v="50"]').click() })
  await panel.waitForFunction(() => !datos.recorriendo && datos.cuantas >= 50, null, { timeout: 20000 })
  assert.ok(await panel.evaluate(() => datos.items.length) < 120, 'no carga de más')
  assert.equal(await pagina.evaluate(() => scrollY), 0)
  await panel.evaluate(() => { document.querySelector('#btn-recorrer').click(); document.querySelector('#menu [data-v="todo"]').click() })
  await panel.waitForFunction((n) => !datos.recorriendo && datos.items.length === n, TOTAL, { timeout: 45000 })
  assert.ok(await pagina.evaluate(() => document.images.length) < 40, 'la web ya las quitó del documento')
  assert.equal(await pagina.evaluate(() => scrollY), 0, 'y vuelve a donde estaba')
  console.log('lote:', await panel.textContent('#cuenta'))

  // 2 · El original sin parámetros, con su formato real; donde no hay original, la copia.
  await panel.waitForFunction(() => /JPG/.test(document.querySelector('#formatos').textContent) && !/Sin identificar/.test(document.querySelector('#formatos').textContent))
  const formatos = () => panel.locator('#formatos button').evaluateAll((bs) => bs.map((b) => b.textContent))
  assert.deepEqual((await formatos()).sort(), ['JPG79', 'PNG40', 'WEBP1'])
  await panel.click('#btn-afinar') // los formatos van dentro de «Filtrar»
  await panel.click('#formatos [data-formato="png"]')
  assert.equal(await panel.locator('.tile').count(), 40, 'un formato')
  await panel.click('#formatos [data-formato="webp"]')
  assert.equal(await panel.locator('.tile').count(), 41, 'dos formatos a la vez')
  if (process.argv.includes('--capturas')) await panel.screenshot({ path: join(RAIZ, 'test', 'panel-formatos.png') })
  await menu(panel, '#btn-elegir', 'todo')
  assert.equal(await panel.textContent('#btn-bajar'), 'Descargar (41)', 'Todo respeta los formatos')

  // 3 · Orden por likes leído de la tarjeta, y la carpeta sale en ese orden.
  await panel.click('#formatos [data-formato="webp"]')
  await menu(panel, '#btn-orden', 'likes')
  const likes = (await panel.locator('.tile .dato').allTextContents()).map(parseFloat)
  assert.equal(likes.length, 40)
  assert.deepEqual(likes, [...likes].sort((a, b) => b - a), 'de más a menos likes')
  await menu(panel, '#btn-elegir', '10')
  await panel.evaluate(() => { const crear = ZIP.crear; ZIP.crear = (a) => { window.__zip = a.map((x) => x.nombre); return crear(a) } })
  pedidas.length = 0
  await panel.click('#btn-bajar')
  await panel.waitForSelector('#bajada.ok')
  const zip = (await panel.evaluate(() => window.__zip)).sort()
  assert.equal(zip.length, 10)
  assert.match(zip[0], /^001-id-\d+\.png$/)
  // La página puede pedir a la vez alguna miniatura suya (con ?): solo cuentan los originales.
  assert.equal(pedidas.filter((u) => !u.includes('?')).length, 10, 'se bajan los originales, no las copias de 400 px')
  await menu(panel, '#btn-fecha', '7')
  assert.ok(await panel.locator('.tile').count() <= 3, 'solo lo de la última semana')

  // 4 · Un lote grande sale en varios ZIP y no se pierde ninguno.
  await menu(panel, '#btn-fecha', '0')
  await panel.click('#formatos [data-formato="png"]')
  await menu(panel, '#btn-orden', 'pagina')
  await menu(panel, '#btn-elegir', 'todo')
  assert.equal(await panel.textContent('#btn-bajar'), `Descargar (${TOTAL})`)
  await panel.evaluate(() => { window.__todo = []; const crear = ZIP.crear; ZIP.crear = (a) => { window.__todo.push(...a.map((x) => x.nombre)); return crear(a) } })
  await panel.click('#btn-bajar')
  await panel.waitForFunction((n) => window.__todo.length === n, TOTAL)
  await panel.waitForFunction((n) => document.querySelector('#estado').textContent.includes(`${n} archivos`), TOTAL)
  assert.ok((await panel.evaluate(() => window.__todo)).includes('id-7.webp'), 'el que no tiene original baja su copia')

  // 5 · Red social: cifras de la propia respuesta de la web, el vídeo en vez de su portada y la foto en 1440.
  const red = await abrir('https://www.instagram.com/usuario/')
  await red.panel.waitForFunction(() => datos.items.length >= 5).catch(() => {})
  await red.panel.evaluate(() => leer())
  await menu(red.panel, '#btn-orden', 'vistas')
  assert.equal(await red.panel.evaluate(() => visibles()[0].url), 'https://cdn.prueba.net/clip.mp4', 'lo más visto primero, y es el vídeo')
  assert.match(await red.panel.locator('.tile .dato').first().textContent(), /^90.mil$/)
  assert.deepEqual(await red.panel.evaluate(() => visibles().slice(1).map((i) => i.url.match(/p(\d)-(\d+)/).slice(1).join('@'))), ['5@1440', '4@1440', '2@1440', '1@1440'])
  await menu(red.panel, '#btn-orden', 'recientes')
  assert.match(await red.panel.evaluate(() => visibles()[0].nombre), /^instagram-post005\.jpg$/i)
  await menu(red.panel, '#btn-orden', 'destacados')
  assert.equal(await red.panel.locator('.tile .dato').first().textContent(), '×225,0')
  if (process.argv.includes('--capturas')) await red.panel.screenshot({ path: join(RAIZ, 'test', 'panel-orden.png') })

  // 6 · Lo de un perfil va a su propia subcarpeta; se quita desde Ajustes y se recuerda.
  await red.panel.evaluate(() => {
    const bajar = chrome.downloads.download.bind(chrome.downloads), crear = ZIP.crear
    window.__destinos = []
    chrome.downloads.download = (o) => { window.__destinos.push(o.filename); return bajar({ ...o, filename: 'prueba.zip' }) }
    ZIP.crear = (a) => { window.__zip = a.map((x) => x.nombre); return crear(a) }
  })
  const destino = async () => {
    await red.panel.evaluate(() => { window.__destinos.length = 0; return bajar(datos.items.filter((i) => i.tipo === 'imagen')) })
    return red.panel.evaluate(() => window.__destinos)
  }
  assert.match((await destino())[0], /^Serapeo\/instagram\.com\/usuario\/[^/]+\.zip$/, 'de serie, en la carpeta del perfil')
  assert.match(await red.panel.textContent('#estado'), /Descargas\/Serapeo\/instagram\.com\/usuario\./)
  assert.equal(await red.panel.evaluate(() => pedido(datos.items.find((i) => i.tipo === 'video')).autor), 'usuario', 'el motor recibe la misma carpeta')
  await red.panel.evaluate(() => varios(datos.items.filter((i) => i.tipo === 'imagen'), 'Serapeo/x', { avance() {} }, 'mezcla', (i) => (/p1-/.test(i.url) ? 'ana' : 'luz')))
  assert.deepEqual(await red.panel.evaluate(() => [window.__destinos.at(-1), [...new Set(window.__zip.map((x) => x.split('/')[0]))].sort()]), ['Serapeo/x/mezcla.zip', ['ana', 'luz']], 'con varios autores, una carpeta por autor dentro del ZIP')
  await red.panel.click('#btn-iconos')
  assert.ok(await red.panel.isChecked('[name="porAutor"]'), 'viene marcada')
  await red.panel.uncheck('[name="porAutor"]')
  assert.match((await destino())[0], /^Serapeo\/instagram\.com\/[^/]+\.zip$/, 'desactivada, como antes')
  await red.panel.reload()
  await red.panel.waitForFunction(() => datos && !porAutor)
  console.log('E2E LOTE OK')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true })
}
