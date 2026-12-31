// Guardados con cifras: un perfil simulado, orden, etiquetas, nota, CSV, copia y restauración en un perfil vacío.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-copia.mjs [carpeta de capturas]
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const png = await readFile(join(RAIZ, 'extension/iconos/serapeo-128.png'))
const PERFIL = 'https://www.tiktok.com/@ana', ids = [1, 2, 3].map((n) => `730000000000000000${n}`)
const videos = ids.map((id, n) => ({ id, createTime: 1766000000 + n * 86400, author: { uniqueId: 'ana' }, stats: { playCount: [1500, 2400000, 90000][n], diggCount: 10 * (n + 1), commentCount: n } }))
const html = `<title>ana</title><script type="application/json">${JSON.stringify({ videos })}</script>
  ${ids.map((id) => `<a href="${PERFIL}/video/${id}"><img width="300" height="400" src="https://fotos.prueba.net/${id}.png"></a>`).join('')}`

const abrir = async () => {
  const perfil = await mkdtemp(join(tmpdir(), 'serapeo-copia-'))
  const ctx = await chromium.launchPersistentContext(perfil, {
    channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1280, height: 800 },
    args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
  })
  await ctx.route('https://www.tiktok.com/**', (r) => r.fulfill({ contentType: 'text/html', body: html }))
  await ctx.route('https://fotos.prueba.net/**', (r) => r.fulfill({ contentType: 'image/png', body: png }))
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 })
  await sw.evaluate((bytes) => { globalThis.fetch = async (u, o) => new Response(o?.method === 'HEAD' ? null : new Uint8Array(bytes), { headers: { 'content-type': 'image/png' } }) }, [...png])
  const web = await ctx.newPage()
  web.setDefaultTimeout(8000)
  await web.goto(`chrome-extension://${new URL(sw.url()).host}/biblioteca.html`)
  // Los archivos que la página manda a Descargas se recogen aquí.
  await web.evaluate(() => { window.__archivos = []; chrome.downloads.download = async (o) => { window.__archivos.push([o.filename, [...new Uint8Array(await (await fetch(o.url)).arrayBuffer())]]); return 1 } })
  return { perfil, ctx, web, ID: new URL(sw.url()).host, async cerrar() { await ctx.close(); await rm(perfil, { recursive: true, force: true }).catch(() => {}) } }
}
const captura = (p, n) => process.argv[2] && p.screenshot({ path: join(process.argv[2], `${n}.png`), animations: 'disabled' })
const nombres = (web) => web.locator('#recursos h2').allTextContents()
const elegir = async (web, boton, opcion) => { await web.click(boton); await web.locator('#menu').getByRole('button', { name: opcion, exact: true }).click() }

let a = await abrir(), b
try {
  // 1 · Guardar desde el panel conserva autor, cifras y fecha.
  const { ctx, web, ID } = a
  const pagina = await ctx.newPage()
  await pagina.goto(PERFIL)
  const panel = await ctx.newPage()
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u).id, PERFIL)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  await panel.waitForSelector('.tile')
  await panel.evaluate(async () => { filtrar('todo'); for (const i of datos.items) if (i.tipo === 'video') elegidos.add(i.url); await guardarElegidos('General') })
  await web.bringToFront()
  await web.waitForFunction(() => document.querySelectorAll('#recursos .check-recurso').length === 3)
  const n = (k) => `TikTok ${ids[k]}`
  assert.match(await web.locator('li', { hasText: n(1) }).locator('.cifras').textContent(), /^@ana · 2,4\sM vistas · 20 likes · 1 comentario$/)

  // 2 · Orden por cifras y por fecha.
  await elegir(web, '#orden', 'Más vistas')
  assert.deepEqual(await nombres(web), [n(1), n(2), n(0)])
  await elegir(web, '#orden', 'Publicado hace menos')
  assert.deepEqual(await nombres(web), [n(2), n(1), n(0)])

  // 3 · Etiquetas y nota: una a una, a varios, y como filtro.
  const ficha = web.locator('li', { hasText: n(1) })
  await ficha.getByRole('button', { name: 'Acciones de' }).click()
  await web.getByRole('button', { name: 'Etiquetas y nota' }).click()
  await web.fill('#ficha-etiquetas', '#Gancho, gancho, Humor')
  await web.fill('#ficha-nota', 'Empieza por el final')
  await captura(web, 'ficha')
  await web.locator('#ficha').getByRole('button', { name: 'Guardar', exact: true }).click()
  await ficha.locator('.nota').waitFor()
  assert.deepEqual(await ficha.locator('.etiquetas button').allTextContents(), ['Gancho', 'Humor'])
  await web.locator('li', { hasText: n(0) }).locator('.check-recurso').check()
  await ficha.locator('.check-recurso').check()
  await web.click('#etiquetar')
  await web.locator('#ficha-usadas').getByRole('button', { name: 'Humor' }).click()
  await web.locator('#ficha').getByRole('button', { name: 'Guardar', exact: true }).click()
  await web.getByText('2 recursos etiquetados.').waitFor()
  assert.deepEqual(await ficha.locator('.etiquetas button').allTextContents(), ['Gancho', 'Humor'], 'sumar no repite ni quita')
  assert.equal(await ficha.locator('.nota').textContent(), 'Empieza por el final')
  await web.click('#limpiar')
  await elegir(web, '#etiqueta', 'Humor')
  assert.deepEqual(await nombres(web), [n(1), n(0)])
  await captura(web, 'guardados-cifras')

  // 4 · CSV de lo que se ve, y copia de todo.
  await web.click('#exportar')
  await web.getByText('2 recursos exportados a Descargas/Serapeo.').waitFor()
  await web.click('#copiar')
  await web.getByText(/^Copia hecha/).waitFor()
  const [[csv, texto], [copia, zip]] = await web.evaluate(() => window.__archivos)
  assert.match(csv, /^Serapeo\/serapeo-guardados-\d{4}-\d\d-\d\d\.csv$/); assert.match(copia, /^Serapeo\/serapeo-copia-.*\.zip$/)
  assert.match(Buffer.from(texto).toString(), new RegExp(`${n(1)};video;General;Gancho, Humor;Empieza por el final;ana;2400000;20;1;`))
  await web.setViewportSize({ width: 390, height: 800 })
  assert.ok(await web.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desborde en 390')
  const antes = await web.evaluate(() => chrome.storage.local.get())
  await a.cerrar(); a = null

  // 5 · En un perfil vacío vuelve todo; repetirla no cambia nada.
  b = await abrir()
  const ruta = join(b.perfil, 'copia.zip')
  await writeFile(ruta, Buffer.from(zip))
  await b.web.setInputFiles('#archivo-copia', ruta)
  await b.web.getByText('3 recursos restaurados.', { exact: true }).waitFor()
  const despues = await b.web.evaluate(() => chrome.storage.local.get())
  const recursos = (d) => Object.entries(d).filter(([k]) => k.startsWith('recurso-')).sort()
  assert.deepEqual(recursos(despues), recursos(antes))
  assert.equal(await b.web.evaluate(async () => (await datosDeVista('readonly', (s) => s.getAll())).filter((v) => v.portada?.type === 'image/png' && v.portada.size > 1000).length), 3, 'las portadas también')
  await b.web.setInputFiles('#archivo-copia', ruta)
  await b.web.getByText('0 recursos restaurados. 3 ya estaban y no cambiaron.').waitFor()
  await b.web.setInputFiles('#archivo-copia', { name: 'x.zip', mimeType: 'application/zip', buffer: Buffer.from('hola') })
  await b.web.getByText('Ese archivo no es una copia de Serapeo.').waitFor()
  console.log('copia: todo bien')
} finally { await a?.cerrar(); await b?.cerrar() }
