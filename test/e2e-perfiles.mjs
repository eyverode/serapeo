// Investigar un perfil simulado: mínimo de vistas, seguirlo, lo nuevo al volver, transcribir lo guardado y comparar ganchos.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-perfiles.mjs [carpeta de capturas]
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const png = await readFile(join(RAIZ, 'extension/iconos/serapeo-128.png'))
const PERFIL = 'https://www.tiktok.com/@ana', DIA = 86400, ahora = Math.floor(Date.now() / 1000)
const VISTAS = [1000, 2000, 300000, 1500, 12000]
let cuantos = 4 // el quinto se publica entre una visita y otra
const id = (n) => `730000000000000000${n}`
const html = () => {
  const orden = [...Array(cuantos).keys()].reverse()
  return `<title>ana</title><script type="application/json">${JSON.stringify({ v: orden.map((n) => ({ id: id(n), createTime: n === 4 ? ahora : ahora - (40 - n) * DIA, author: { uniqueId: 'ana' }, stats: { playCount: VISTAS[n], diggCount: 5 } })) })}</script>
    ${orden.map((n) => `<a href="${PERFIL}/video/${id(n)}"><img width="250" height="300" src="https://fotos.prueba.net/${n}.png"></a>`).join('')}`
}
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-perfiles-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: { width: 1280, height: 800 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
const captura = (p, n) => process.argv[2] && p.screenshot({ path: join(process.argv[2], `${n}.png`), animations: 'disabled' })
try {
  await ctx.route('https://www.tiktok.com/**', (r) => r.fulfill({ contentType: 'text/html', body: html() }))
  await ctx.route('https://fotos.prueba.net/**', (r) => r.fulfill({ contentType: 'image/png', body: png }))
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 }), ID = new URL(sw.url()).host
  await sw.evaluate((bytes) => {
    globalThis.fetch = async (u, o) => new Response(o?.method === 'HEAD' ? null : new Uint8Array(bytes), { headers: { 'content-type': 'image/png' } })
    globalThis.__motor = []
    globalThis.trabajoNativo = async (p) => {
      globalThis.__motor.push(p)
      if (/0003$/.test(p.url)) throw new Error('no se detectó voz en el audio')
      return [{ archivo: 'C:/x.txt', extracto: `Texto entero de ${p.url.slice(-1)} con rodillas`, gancho: `Gancho ${p.url.slice(-1)}` }]
    }
  }, [...png])
  const pagina = await ctx.newPage()
  await pagina.goto(PERFIL)
  const panel = await ctx.newPage()
  panel.setDefaultTimeout(6000)
  await panel.setViewportSize({ width: 400, height: 760 })
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const tab = await panel.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url === u).id, PERFIL)
  await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
  await panel.waitForSelector('.tile')
  await panel.click('#filtros [data-f="todo"]')
  const vistos = () => panel.evaluate(() => visibles().map((i) => Number(i.post.slice(-1))).sort())
  assert.deepEqual(await vistos(), [0, 1, 2, 3])

  // 1 · Mínimo de vistas: de la lista, escrito a mano y por encima de lo normal.
  await panel.click('#btn-afinar')
  await panel.click('#btn-umbral')
  await captura(panel, 'umbral')
  await panel.getByRole('button', { name: /^Más de 100 mil vistas$/ }).click()
  assert.deepEqual(await vistos(), [2])
  await panel.click('#btn-umbral')
  await panel.fill('#umbral-otro', '1,5 mil')
  await panel.keyboard.press('Enter')
  assert.deepEqual(await vistos(), [1, 2, 3])
  await panel.click('#btn-umbral')
  await panel.getByRole('button', { name: '3 veces lo normal en la cuenta' }).click()
  assert.deepEqual(await vistos(), [2])
  assert.equal(await panel.textContent('#btn-umbral'), '×3 lo normal')
  await panel.click('#btn-umbral')
  await panel.getByRole('button', { name: 'Cualquier cifra' }).click()
  assert.deepEqual(await vistos(), [0, 1, 2, 3])

  // 2 · Seguir el perfil: hoy no hay nada nuevo; al volver, solo lo publicado después.
  await panel.click('#btn-seguir')
  await panel.getByText(/^ana · nada nuevo desde el /).waitFor()
  assert.equal(await panel.isVisible('#btn-nuevas'), false)
  await panel.evaluate(async () => { const k = 'perfil-tiktok.com/@ana', p = (await chrome.storage.local.get(k))[k]; await chrome.storage.local.set({ [k]: { ...p, desde: p.desde - 2 * 864e5, tocado: p.tocado - 2 * 864e5 } }) })
  cuantos = 5
  await pagina.reload()
  await panel.reload()
  await panel.getByText(/^ana · 1 nueva desde el /).waitFor()
  await panel.click('#btn-nuevas')
  assert.deepEqual(await vistos(), [4])
  await captura(panel, 'perfil-nuevas')
  await panel.reload()
  await panel.getByText(/^ana · 1 nueva desde el /).waitFor() // sigue siendo la misma visita
  await panel.setViewportSize({ width: 300, height: 760 })
  assert.ok(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desborde a 300')

  // 3 · Guardarlos y transcribir la selección; lo que falla lo dice y no para el resto.
  await panel.evaluate(async () => { filtrar('todo'); for (const i of datos.items) if (i.tipo === 'video') elegidos.add(i.url); await guardarElegidos('General') })
  const web = await ctx.newPage()
  web.setDefaultTimeout(8000)
  await web.goto(`chrome-extension://${ID}/biblioteca.html`)
  await web.waitForFunction(() => document.querySelectorAll('#recursos .check-recurso').length === 5)
  assert.equal(await web.isVisible('#ganchos'), false)
  await web.click('#seleccionar')
  await web.click('#transcribir')
  await web.getByText('4 transcritos. 1 no se pudo: no se detectó voz en el audio').waitFor()
  assert.ok((await sw.evaluate(() => globalThis.__motor)).every((p) => p.modo === 'transcribir' && p.detallada && p.carpeta === 'General' && !p.abrir))

  // 4 · Buscar por lo que se dice y comparar cómo empiezan, por vistas.
  await web.fill('#buscar', 'de 2 con rodillas')
  assert.equal(await web.locator('#recursos .check-recurso').count(), 1)
  await web.fill('#buscar', '')
  await web.click('#ganchos')
  assert.deepEqual(await web.locator('#recursos h2').allTextContents(), ['«Gancho 2»', '«Gancho 4»', '«Gancho 1»', '«Gancho 0»'])
  assert.match(await web.locator('#recursos .cifras').first().textContent(), /^@ana · 300\smil vistas · 5 likes · ×150,0 de lo normal$/)
  assert.equal(await web.isVisible('#eliminar'), false)
  await captura(web, 'ganchos')
  await web.click('#ganchos')
  assert.equal(await web.locator('#recursos .check-recurso').count(), 5)

  // 5 · Los perfiles seguidos están en Guardados y se dejan de seguir desde ahí.
  await web.getByRole('button', { name: 'Dejar de seguir a ana' }).click()
  await web.locator('#perfiles').waitFor({ state: 'hidden' })
  console.log('perfiles: todo bien')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
