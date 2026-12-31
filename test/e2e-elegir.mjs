// Pestañas que caben, elegir todo, bajar todo sin elegir, sueltos o en ZIP, y cancelar. Con la extensión real y un servidor propio.
// Uso: PLAYWRIGHT_DIR=<carpeta con playwright> node test/e2e-elegir.mjs [carpeta-para-capturas]
import assert from 'node:assert/strict'
import http from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const TOTAL = 12, PESO = 3e6, esperar = (ms) => new Promise((r) => setTimeout(r, ms))
let lento = 0
const web = http.createServer(async (req, res) => {
  const n = /^\/informe-(\d+)\.pdf/.exec(req.url)?.[1]
  if (!n) {
    res.setHeader('content-type', 'text/html; charset=utf-8')
    return res.end(`<!doctype html><title>Informes</title>${Array.from({ length: TOTAL }, (_, i) => `<p><a href="/informe-${i}.pdf">${i ? 'PDF' : 'Memoria anual de la biblioteca, tomo primero'}</a>`).join('')}`)
  }
  res.writeHead(200, { 'content-type': 'application/pdf', 'content-length': PESO })
  if (req.method === 'HEAD') return res.end()
  for (let k = 0; k < 10 && !res.destroyed; k++) { res.write(Buffer.alloc(PESO / 10, 37)); await esperar(20 + lento) }
  res.end()
})
await new Promise((r) => web.listen(0, '127.0.0.1', r))
const WEB = `http://127.0.0.1:${web.address().port}/`, perfil = await mkdtemp(join(tmpdir(), 'serapeo-elegir-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, locale: 'es-ES',
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker'), ID = new URL(sw.url()).host
  const pagina = await ctx.newPage()
  await pagina.goto(WEB)
  const panel = await ctx.newPage()
  panel.setDefaultTimeout(15000)
  panel.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1 })
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  // Quien venía de la 1.0 con los 1080p de fábrica pasa a Máxima; lo que se elija después se respeta.
  await panel.evaluate(() => { localStorage.clear(); localStorage.calidad = '1080' })
  const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u).id, WEB)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  await panel.waitForFunction(() => datos)
  assert.equal(await panel.textContent('#calidad'), 'Máxima')
  await panel.evaluate(() => { localStorage.calidad = '1080' })
  await panel.reload()
  await panel.waitForFunction(() => datos)
  assert.equal(await panel.textContent('#calidad'), '1080p', 'elegida a mano, se queda')

  // 1 · Ninguna pestaña se sale, ni en el panel más estrecho ni con cifras largas.
  for (const width of [300, 366, 420, 640]) {
    await panel.setViewportSize({ width, height: 760 })
    await panel.evaluate(() => { ['240', '12 mil', '9999', '120', '1234', '360'].forEach((n, k) => { document.querySelectorAll('#filtros button')[k].dataset.n = n }) })
    const { fuera, linea } = await panel.evaluate(() => ({ fuera: [...document.querySelectorAll('#filtros button, .herramientas *')].filter((b) => b.getBoundingClientRect().right > innerWidth || b.scrollWidth > b.clientWidth + 1 && b.matches('#filtros *')).map((b) => b.id || b.dataset.f), linea: document.querySelector('.herramientas').offsetHeight }))
    assert.deepEqual(fuera, [], `a ${width} px`)
    assert.ok(linea < 50, `a ${width} px las herramientas van en una línea`)
  }

  // 2 · Elegir todo, quitar uno y volver.
  await panel.setViewportSize({ width: 366, height: 760 })
  await panel.click('[data-f="documento"]')
  await panel.waitForFunction((n) => document.querySelector('#titulo-resto').textContent === `${n} documentos · 34,3 MB`, TOTAL)
  assert.equal(await panel.locator('.nombre').first().textContent(), 'Memoria anual de la biblioteca, tomo primero', 'el título que le da la página')
  assert.equal(await panel.isVisible('#calidad'), false, 'un documento no tiene calidad de vídeo')
  assert.equal(await panel.textContent('#btn-bajar'), `Descargar todo (${TOTAL})`)
  if (process.argv[2]) await panel.screenshot({ path: join(process.argv[2], 'elegir.png') })
  await panel.click('#btn-todos')
  assert.equal(await panel.textContent('#btn-bajar'), `Descargar (${TOTAL})`)
  await panel.locator('.check').first().click()
  assert.equal(await panel.getAttribute('#btn-todos', 'aria-pressed'), 'mixed')
  await panel.keyboard.press('Control+a')
  assert.equal(await panel.getAttribute('#btn-todos', 'aria-pressed'), 'true')
  await panel.keyboard.press('Control+a')
  assert.equal(await panel.textContent('#btn-bajar'), `Descargar todo (${TOTAL})`)

  // 3 · Un clic lo baja todo, en ZIP o suelto.
  const terminadas = () => panel.evaluate(async () => (await chrome.downloads.search({ state: 'complete' })).length)
  const bajar = async () => {
    const t = Date.now()
    await panel.click('#btn-bajar')
    await panel.waitForSelector('#bajada.ok')
    const s = (Date.now() - t) / 1000
    await panel.waitForFunction(() => !bajando)
    return s
  }
  const zip = await bajar()
  assert.match(await panel.textContent('#estado'), /^ZIP con 12 archivos/)
  assert.equal(await terminadas(), 1)
  await panel.click('#entrega')
  await panel.click('#menu [data-v="sueltos"]')
  const sueltos = await bajar()
  assert.match(await panel.textContent('#estado'), /^12 archivos en Descargas\/Serapeo\/127\.0\.0\.1\.$/)
  assert.equal(await terminadas(), 1 + TOTAL)
  console.log(`${TOTAL} documentos de 3 MB · ZIP ${zip.toFixed(1)} s · sueltos ${sueltos.toFixed(1)} s`)

  // 4 · Cancelar suelta el panel al momento, de las dos formas.
  lento = 700
  for (const forma of ['sueltos', 'zip']) {
    await panel.click('#entrega')
    await panel.click(`#menu [data-v="${forma}"]`)
    await panel.click('#btn-bajar')
    await esperar(600)
    const t = Date.now()
    await panel.click('#btn-cancelar')
    await panel.waitForFunction(() => /Descarga cancelada/.test(document.querySelector('#estado').textContent) && !bajando)
    assert.ok(Date.now() - t < 2500, `cancelar (${forma}) tardó ${Date.now() - t} ms`)
    assert.equal(await terminadas(), 1 + TOTAL, 'nada a medias queda como terminado')
    assert.equal(await panel.isVisible('#btn-cancelar'), false)
  }
  console.log('E2E ELEGIR OK')
} finally {
  await ctx.close()
  web.closeAllConnections()
  web.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
