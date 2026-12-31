// Lo elegido, los guardados y el camino de vuelta a la página, con una galería infinita que quita lo que sale de pantalla.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-guardados.mjs [carpeta para capturas]
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const png = await readFile(join(RAIZ, 'extension/iconos', 'serapeo-128.png'))
const TOTAL = 64, WEB = 'https://galeria.prueba.net', VIDEO = 'https://www.youtube.com/watch?v=arj7oStGLkU'
// La misma galería en el documento o dentro de una caja con su propio scroll.
const galeria = (caja) => `<!doctype html><title>Galería</title><style>body{margin:0}#s{${caja ? 'height:100vh;overflow-y:auto' : ''}}#c{position:relative}a{position:absolute}img{width:280px;height:240px;display:block}</style><div id="s"><div id="c"></div></div><script>
  const T = ${TOTAL}, c = document.getElementById('c'), s = ${caja ? "document.getElementById('s')" : 'document.scrollingElement'}
  c.style.height = T / 4 * 300 + 'px'
  function ver() {
    const a = Math.max(0, Math.floor((s.scrollTop - 300) / 300) * 4), b = Math.min(T, Math.ceil((s.scrollTop + innerHeight + 300) / 300) * 4)
    for (const t of [...c.children]) if (t.dataset.n < a || t.dataset.n >= b) t.remove()
    for (let n = a; n < b; n++) if (!c.querySelector('[data-n="' + n + '"]')) {
      const t = document.createElement('a'); t.dataset.n = n; t.style.cssText = 'left:' + n % 4 * 300 + 'px;top:' + Math.floor(n / 4) * 300 + 'px'
      t.href = n === 1 ? '${VIDEO}' : n === 0 ? '${VIDEO.slice(0, -1)}A' : '/e/' + n; t.innerHTML = '<img src="https://fotos.prueba.net/id-' + n + '.png">'; c.append(t)
    }
  }
  ;(${caja} ? s : window).addEventListener('scroll', ver); ver()
</script>`

const perfil = await mkdtemp(join(tmpdir(), 'serapeo-guardados-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1280, height: 720 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const blog = `<title>Blog</title>${[1, 2, 3].map((n) => `<p><img width="300" height="200" src="https://fotos.prueba.net/b-${n}.png"></p>`).join('')}<p>90 likes <a href="${VIDEO}"><img width="300" height="200" src="https://fotos.prueba.net/b-4.png"></a></p>`
  await ctx.route(`${WEB}/**`, (r) => r.fulfill({ contentType: 'text/html', body: r.request().url().includes('blog') ? blog : galeria(r.request().url().includes('caja')) }))
  await ctx.route('https://fotos.prueba.net/**', (r) => r.fulfill({ contentType: 'image/png', body: png }))
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 })
  const ID = new URL(sw.url()).host
  // El fondo no pasa por ctx.route: su red, sus descargas y el motor se cambian aquí por unos de prueba.
  await sw.evaluate((bytes) => {
    Object.assign(globalThis, { __bajadas: [], __motor: [], __caida: false })
    globalThis.fetch = async (u, o) => (String(u).startsWith('data:') ? new Response(null, { status: 404 }) : globalThis.__caida ? new Response('', { status: 404 }) : new Response(o?.method === 'HEAD' ? null : new Uint8Array(bytes), { headers: { 'content-type': 'image/png' } }))
    globalThis.descargarDirecto = async (url, nombre) => { globalThis.__bajadas.push([url, nombre]); return 9000 + globalThis.__bajadas.length }
    globalThis.trabajoNativo = async (p) => { globalThis.__motor.push(p); return ['C:/Descargas/Serapeo/Biblioteca/Ideas/v.mp4'] }
  }, [...png])
  const abrir = async (url) => {
    const pagina = await ctx.newPage()
    await pagina.goto(url)
    const panel = await ctx.newPage()
    panel.setDefaultTimeout(6000)
    await panel.setViewportSize({ width: 400, height: 760 })
    await panel.goto(`chrome-extension://${ID}/panel.html`)
    const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u).id, url)
    await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
    await panel.waitForSelector('.tile')
    await panel.click('#filtros [data-f="todo"]')
    return { pagina, panel }
  }
  const foto = (p, n) => p.locator('.tile', { has: p.locator(`.ver[aria-label$="id-${n}.png"]`) })
  const captura = (p, nombre) => process.argv[2] && p.screenshot({ path: join(process.argv[2], `${nombre}.png`) })

  // 1 · Pulsar un archivo lleva la página hasta él, aunque la web ya lo haya quitado; y un botón vuelve arriba.
  const parte = process.env.PARTE // 'pagina' o 'guardar'; sin ella, todo
  for (const url of parte === 'guardar' ? [] : [`${WEB}/`, `${WEB}/caja`]) {
    const { pagina, panel } = await abrir(url)
    const altura = () => pagina.evaluate(() => Math.max(scrollY, document.getElementById('s').scrollTop))
    const centrada = (n) => pagina.waitForFunction((n) => {
      const img = document.querySelector(`[data-n="${n}"] img`), r = img?.getBoundingClientRect()
      return r && r.top >= 0 && r.bottom <= innerHeight && img.getAnimations().length > 0
    }, n, { timeout: 8000, polling: 50 })
    assert.equal(await panel.isVisible('#btn-inicio'), false, 'arriba del todo no hace falta')
    await pagina.bringToFront()
    await panel.evaluate(() => { document.querySelector('#btn-recorrer').click(); document.querySelector('#menu [data-v="todo"]').click() })
    await panel.waitForFunction((n) => !datos.recorriendo && datos.items.length >= n, TOTAL, { timeout: 20000, polling: 200 })
    assert.equal(await altura(), 0)
    assert.equal(await pagina.evaluate(() => !!document.querySelector('[data-n="60"]')), false, 'la web ya la quitó')
    await foto(panel, 60).locator('.ver').click()
    await centrada(60)
    assert.ok(await altura() > 3000)
    await panel.waitForSelector('#btn-inicio:not([hidden])')
    await captura(panel, 'panel-inicio')
    await panel.click('#btn-inicio')
    await pagina.waitForFunction(() => scrollY === 0 && document.getElementById('s').scrollTop === 0, null, { timeout: 5000 })
    await panel.waitForSelector('#btn-inicio', { state: 'hidden' })
    // En pleno recorrido también: lo para y va.
    await panel.evaluate(() => { document.querySelector('#btn-recorrer').click(); document.querySelector('#menu [data-v="todo"]').click(); return new Promise((r) => setTimeout(r, 700)) })
    await panel.evaluate(() => irA(datos.items.find((i) => i.url.endsWith('id-40.png'))))
    await centrada(40)
    if (url.endsWith('caja')) { await pagina.close(); await panel.close() }
  }

  if (parte !== 'pagina') {
  // 2 · Elegir con la marca, ver solo lo elegido y quitar de ahí.
  const { panel } = await abrir(`${WEB}/?guardar`)
  assert.equal(await panel.locator('.check:checked').count() > 0, await panel.evaluate(() => elegidos.size > 0))
  if (await panel.isVisible('#btn-quitar')) await panel.click('#btn-quitar')
  assert.equal(await panel.isVisible('#eleccion'), false, 'sin nada elegido no estorba')
  for (const n of [2, 3, 4]) await foto(panel, n).locator('.check').check()
  await panel.locator('.tile', { has: panel.locator(`.ver[aria-label$="${VIDEO}"]`) }).locator('.check').check()
  assert.equal(await panel.textContent('#btn-bajar'), 'Descargar (4)')
  await panel.click('#btn-ver')
  assert.equal(await panel.locator('.tile').count(), 4, 'solo lo elegido')
  await captura(panel, 'panel-elegidos')
  await foto(panel, 4).locator('.check').click()
  assert.equal(await panel.locator('.tile').count(), 3, 'quitarlo de la elección lo saca de la vista')
  assert.equal(await panel.textContent('#btn-bajar'), 'Descargar (3)')

  // 3 · A una carpeta nueva; lo guardado sale de la elección y no se repite.
  await panel.click('#btn-guardar')
  await captura(panel, 'panel-guardar')
  assert.ok(await panel.evaluate(() => { const m = document.querySelector('#guardar'); return m.scrollWidth <= m.clientWidth }), 'el menú de carpetas cabe entero')
  await panel.fill('#guardar-nueva', 'Ideas')
  await panel.keyboard.press('Enter')
  await panel.waitForFunction(() => /^3 guardados en «Ideas»\.$/.test(document.querySelector('#estado').textContent))
  assert.equal(await panel.isVisible('#eleccion'), false)
  assert.ok(await panel.locator('.tile').count() > 4, 'vuelve a la lista de antes')
  await foto(panel, 2).locator('.check').check()
  await panel.click('#btn-guardar')
  await panel.locator('#guardar-carpetas').getByRole('button', { name: 'Ideas' }).click()
  await panel.waitForFunction(() => /^0 guardados en «Ideas»\. 1 ya estaba\.$/.test(document.querySelector('#estado').textContent))
  const guardados = await panel.evaluate(async () => Object.values(await chrome.storage.local.get()).filter((r) => r?.marcador))
  assert.deepEqual(guardados.map((r) => [r.carpeta, r.tipo, r.recurso]).sort(), [['Ideas', 'imagen', 'https://fotos.prueba.net/id-2.png'], ['Ideas', 'imagen', 'https://fotos.prueba.net/id-3.png'], ['Ideas', 'video', VIDEO]])
  // Lo guardado y lo descargado quedan marcados, también al volver a abrir el panel.
  const marcas = (n) => foto(panel, n).locator('.hecho svg').count()
  await panel.waitForFunction(() => document.querySelectorAll('.hecho').length === 3)
  assert.equal(await foto(panel, 2).locator('.ver').getAttribute('title'), 'Ver en la página · Guardado en Ideas')
  await panel.evaluate(() => { chrome.downloads.download = async () => 1; chrome.downloads.search = async () => [{ state: 'complete', filename: 'C:/x.png', bytesReceived: 1, totalBytes: 1 }] })
  for (const n of [2, 6]) { await foto(panel, n).locator('.uno').click(); await panel.waitForFunction(() => /Guardado en Descargas/.test(document.querySelector('#estado').textContent) && !bajando); await panel.waitForFunction((n) => bajados.has(`https://fotos.prueba.net/id-${n}.png`), n) }
  await panel.reload()
  await panel.click('#filtros [data-f="todo"]')
  await foto(panel, 6).locator('.hecho').waitFor()
  assert.deepEqual([await marcas(2), await marcas(3), await marcas(6), await marcas(7)], [2, 1, 1, 0])
  await captura(panel, 'panel-marcas')

  // Mayús + clic: todo lo que hay entre los dos, para marcar y para quitar.
  await panel.click('#btn-quitar').catch(() => {})
  const enLista = panel.locator('#lista .check'), orden = await enLista.evaluateAll((cs) => cs.map((c) => c.value))
  if (process.env.VER) console.log(orden.map((u) => u.match(/id-(\d+)/)?.[1] || 'v').join(' '))
  const elegidas = () => panel.evaluate(() => [...elegidos])
  await enLista.nth(3).click()
  await enLista.nth(8).click({ modifiers: ['Shift'] })
  assert.deepEqual((await elegidas()).sort(), orden.slice(3, 9).sort(), 'del primero al último, los dos incluidos')
  await enLista.nth(5).click({ modifiers: ['Shift'] })
  assert.deepEqual((await elegidas()).sort(), orden.slice(3, 5).sort(), 'hacia atrás, quita')
  await panel.click('#btn-quitar')
  await foto(panel, 5).locator('.check').click()

  // Un solo enlace a un vídeo en la página: las fotos de al lado no son suyas.
  const otro = await abrir(`${WEB}/blog`)
  assert.deepEqual(await otro.panel.evaluate(() => visibles().filter((i) => i.tipo === 'imagen').map((i) => i.url.match(/b-\d/)[0]).sort()), ['b-1', 'b-2', 'b-3'], 'las fotos salen en Todo')
  assert.ok(await otro.panel.evaluate(() => visibles().some((i) => i.stream && /arj7/.test(i.url)) && !visibles().some((i) => i.tipo === 'imagen' && (i.post || i.likes))))
  await panel.click('#btn-guardar')
  await panel.fill('#guardar-nueva', 'a/b')
  await panel.keyboard.press('Enter')
  await panel.waitForFunction(() => /nombre de carpeta válido/.test(document.querySelector('#estado').textContent))

  // 4 · La página de guardados: por carpeta, y de ahí se bajan a la suya.
  const [web] = await Promise.all([ctx.waitForEvent('page'), panel.click('a[href="biblioteca.html"]')])
  web.setDefaultTimeout(6000)
  await web.getByRole('heading', { name: 'Guardados', level: 1 }).waitFor()
  await web.getByRole('navigation').getByRole('button', { name: 'Ideas' }).click()
  await web.waitForFunction(() => document.querySelectorAll('#recursos .check-recurso').length === 3)
  await captura(web, 'guardados')
  await web.click('#seleccionar')
  await web.click('#descargar')
  await web.getByText('3 en Descargas/Serapeo/Biblioteca.', { exact: true }).waitFor()
  assert.deepEqual((await sw.evaluate(() => globalThis.__bajadas)).sort(), [2, 3].map((n) => [`https://fotos.prueba.net/id-${n}.png`, `Serapeo/Biblioteca/Ideas/id-${n}.png`]))
  assert.deepEqual((await sw.evaluate(() => globalThis.__motor)).map((p) => [p.url, p.carpeta]), [[VIDEO, 'Ideas']], 'el vídeo lo baja el motor desde su publicación')
  // La web ya no da la imagen: sale la copia que se hizo al guardar.
  await sw.evaluate(() => { globalThis.__caida = true })
  await web.evaluate(() => { window.__copias = []; chrome.downloads.download = async (o) => { window.__copias.push([o.url.slice(0, 5), o.filename]); return 1 } })
  await web.locator('li', { hasText: 'id-3' }).getByRole('button', { name: 'Descargar' }).click()
  await web.getByText(/1 desde la copia guardada/).waitFor()
  assert.deepEqual(await web.evaluate(() => window.__copias), [['blob:', 'Serapeo/Biblioteca/Ideas/id-3.png']])

  // Una web no puede pedir nada de esto: solo las páginas de la extensión.
  assert.match(await sw.evaluate(() => gestionarBiblioteca({ serapeo: 'bajar', clave: 'recurso-x' }, { url: 'https://example.com/' }).catch((e) => e.message)), /no disponible/)
  if (process.argv[2]) for (const [w, tema] of [[300, 'light'], [400, 'dark']]) {
    await panel.setViewportSize({ width: w, height: 760 })
    await panel.emulateMedia({ colorScheme: tema })
    await panel.bringToFront()
    await captura(panel, `panel-${w}-${tema}`)
    assert.ok(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desborde a ' + w)
  }
  }
  console.log('guardados: todo bien')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
