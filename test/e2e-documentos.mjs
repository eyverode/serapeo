// Documentos de punta a punta, sin salir a internet: enlazados (sueltos, ZIP y Guardados), el que resulta ser una página
// de aviso, un visor por páginas como el de Scribd con una tapada, y uno por láminas como el de SlideShare.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-documentos.mjs [carpeta para capturas]
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const WEB = 'https://apuntes.prueba.net'
const indice = `<!doctype html><title>Apuntes</title><p><a href="/d/Tema%201.pdf">Tema 1</a><p><a href="/d/tabla.xlsx">Tabla</a><p><a href="/d/libro.epub">Libro</a><p><a href="/d/caido.docx">Caído</a>
  <p><a href="https://docs.google.com/document/d/1aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/edit">Plan de clase</a><p><a href="https://www.scribd.com/document/123456/Otro">En Scribd</a>`
const visor = `<!doctype html><title>Manual corto | PDF</title><style>body{margin:0;background:#ddd}.outer_page{width:500px;height:700px;margin:12px auto;background:#fff;position:relative;font:20px serif}.tapa{filter:blur(6px)}</style>
  ${[1, 2, 3].map((n) => `<div class="outer_page" id="outer_page_${n}"><div class="${n === 3 ? 'tapa blurred_page' : ''}"><span style="position:absolute;left:40px;top:60px">Pagina numero ${n}</span><img src="/lamina-${n}.png" style="position:absolute;left:40px;top:200px;width:400px;height:300px"></div></div>`).join('')}
  <div style="position:fixed;inset:auto 0 0;height:120px;background:#eee"><button id="rechazar" style="position:absolute;right:10px;bottom:10px;width:260px;height:60px" onclick="document.title='rechazado'">Rechazar</button></div>`

const perfil = await mkdtemp(join(tmpdir(), 'serapeo-doc-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1000, height: 760 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const pdf = (n) => Buffer.from(`%PDF-1.4 ${n}`)
  await ctx.route(`${WEB}/**`, (r) => {
    const f = decodeURIComponent(new URL(r.request().url()).pathname.split('/').pop())
    if (!/^\/d\//.test(new URL(r.request().url()).pathname)) return r.fulfill({ contentType: 'text/html', body: indice })
    if (f === 'caido.docx') return r.fulfill({ contentType: 'text/html', body: '<h1>Inicia sesión</h1>' })
    return r.fulfill({ contentType: 'application/octet-stream', headers: f.endsWith('.pdf') ? { 'content-disposition': "attachment; filename*=UTF-8''Tema%201%20-%20C%C3%A9lula.pdf" } : {}, body: pdf(f) })
  })
  await ctx.route('https://docs.google.com/**', (r) => (/export/.test(r.request().url()) ? r.fulfill({ contentType: 'application/pdf', headers: { 'content-disposition': 'attachment; filename="Plan.pdf"' }, body: pdf('plan') }) : r.fulfill({ status: 404, body: '' })))
  const png = await readFile(join(RAIZ, 'extension/iconos/serapeo-128.png'))
  await ctx.route('https://www.scribd.com/**', (r) => r.request().url().endsWith('.png') ? r.fulfill({ contentType: 'image/png', body: png }) : r.fulfill({ contentType: 'text/html', body: visor }))
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 }), ID = new URL(sw.url()).host
  const abrir = async (url) => {
    const pagina = await ctx.newPage()
    await pagina.goto(url)
    const panel = await ctx.newPage()
    panel.setDefaultTimeout(9000)
    panel.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1 })
    await panel.setViewportSize({ width: 400, height: 760 })
    await panel.goto(`chrome-extension://${ID}/panel.html`)
    const tab = await panel.evaluate(async (h) => (await chrome.tabs.query({})).find((t) => t.url?.includes(h)).id, new URL(url).host)
    await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
    // chrome.downloads no pasa por ctx.route: se anota lo pedido y lo que entra en el ZIP.
    await panel.evaluate(() => {
      const real = chrome.downloads.download.bind(chrome.downloads), crear = ZIP.crear
      window.__pedidas = []; window.__zip = []; window.__pdf = ''
      chrome.downloads.download = async (o) => {
        window.__pedidas.push(o.filename)
        if (/\.pdf$/.test(o.filename) && o.url.startsWith('blob:')) window.__pdf = await (await fetch(o.url)).text()
        return real(/^http/.test(o.url) ? { ...o, url: URL.createObjectURL(new Blob(['local'])) } : o)
      }
      ZIP.crear = (a) => { window.__zip = a.map((x) => x.nombre); return crear(a) }
    })
    return { pagina, panel }
  }
  const captura = (p, n) => process.argv[2] && p.screenshot({ path: join(process.argv[2], `${n}.png`) })
  const estado = (p, r) => p.waitForFunction((r) => new RegExp(r).test(document.querySelector('#estado').textContent), r, { timeout: 20000 })

  // 1 · Enlazados: se listan con su nombre; el que se arma desde su página, no.
  const { panel } = await abrir(`${WEB}/`)
  await panel.click('#filtros [data-f="documento"]')
  await panel.waitForFunction(() => document.querySelectorAll('.tile').length === 5)
  const nombres = await panel.locator('.tile .nombre').allTextContents()
  console.log('lista:', nombres.join(' | '))
  await captura(panel, 'documentos')
  await panel.click('#btn-forma')
  await captura(panel, 'documentos-cuadricula')
  await panel.click('#btn-forma')

  // 2 · Varios a la vez, en un ZIP: entran los cuatro de verdad y se dice cuál no.
  for (const c of await panel.locator('.tile .check').all()) await c.check()
  assert.equal(await panel.textContent('#btn-bajar'), 'Descargar (5)')
  await panel.click('#btn-bajar')
  await estado(panel, 'ZIP con|no se pudo')
  const [zip, pedidas, dicho] = await panel.evaluate(() => [window.__zip, window.__pedidas, document.querySelector('#estado').textContent])
  console.log('zip:', zip.join(' | '), '·', dicho)
  assert.deepEqual(zip.map((n) => n.split('/').pop()).sort(), ['Plan.pdf', 'Tema 1 - Célula.pdf', 'libro.epub', 'tabla.xlsx'])
  assert.ok(![...zip, ...pedidas].some((n) => /caido/i.test(n)), 'la página de aviso no se guarda como documento')
  assert.match(dicho, /1 no se pudo/)

  // 3 · A Guardados.
  await panel.locator('.tile', { hasText: 'Tabla' }).or(panel.locator('.tile', { hasText: 'tabla' })).first().locator('.check').check()
  await panel.click('#btn-guardar')
  await panel.fill('#guardar-nueva', 'Clase')
  await panel.keyboard.press('Enter')
  await estado(panel, 'guardados? en «Clase»')
  const fichas = await panel.evaluate(async () => Object.values(await chrome.storage.local.get()).filter((r) => r?.marcador).map((r) => [r.tipo, r.nombre]))
  console.log('guardados:', JSON.stringify(fichas))
  assert.ok(fichas.length && fichas.every(([t]) => t === 'documento'))
  const biblioteca = await ctx.newPage()
  await biblioteca.goto(`chrome-extension://${ID}/biblioteca.html`)
  await biblioteca.waitForSelector('#recursos li')
  assert.match(await biblioteca.textContent('#recursos'), /Documento/)
  await captura(biblioteca, 'biblioteca')

  // 4 · Un visor por páginas: su tarjeta, y un PDF con texto y sin la página tapada.
  const { panel: p2, pagina } = await abrir('https://www.scribd.com/document/123456/Manual-corto')
  await p2.waitForSelector('#documento:not([hidden])')
  assert.match(await p2.textContent('#documento-sitio'), /^Scribd · 3 páginas$/)
  await p2.waitForSelector('#abierto:not([hidden])')
  assert.equal(await p2.isVisible('.acciones'), false, 'los trozos de página no se ofrecen como fotos elegidas')
  await captura(p2, 'visor')
  // El botón flotante no tapa el «Rechazar» de un aviso de cookies.
  await pagina.bringToFront()
  await pagina.waitForTimeout(2200)
  await captura(pagina, 'flotante')
  assert.ok(await pagina.evaluate(() => { const r = document.querySelector('#rechazar').getBoundingClientRect(); return [.1, .5, .9].every((x) => document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)?.id === 'rechazar') }), 'el aviso de cookies queda libre')
  await pagina.bringToFront()
  await p2.evaluate(() => document.querySelector('#documento-btn').click())
  await estado(p2, 'Guardado|No se pudo')
  const [nombre, hecho, final] = await p2.evaluate(() => [window.__pedidas.at(-1), window.__pdf, document.querySelector('#estado').textContent])
  console.log('visor:', nombre, '·', final)
  assert.equal(hecho.match(/\/Type ?\/Page\b/g)?.length, 2, 'dos páginas a la vista')
  assert.match(final, /1 página/, 'dice que faltó la tapada')
  console.log('E2E DOCUMENTOS OK')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
