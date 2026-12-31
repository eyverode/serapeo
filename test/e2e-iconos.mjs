// Iconos sobre la página: dónde salen, cuáles y que el cambio llega sin recargar. Extensión real en Edge, Instagram simulado.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-iconos.mjs [carpeta para capturas]
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const IG = 'https://www.instagram.com'
const png = await readFile(join(RAIZ, 'extension/iconos', 'serapeo-128.png'))
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-iconos-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: { width: 1000, height: 700 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  await ctx.route(/instagram\.com|example\.(com|xxx)/, (r) => r.request().url().includes('/img/') ? r.fulfill({ contentType: 'image/png', body: png })
    : r.fulfill({ contentType: 'text/html', body: `${r.request().url().includes('/rta') ? '<meta name="RATING" content="RTA-5042-1996-1400-1577-RTA">' : ''}<body style="margin:0"><a href="/nasa/reel/ABC123/"><img src="/img/a.png" width="300" height="300"></a><img src="/img/b.png" width="300" height="300">` }))
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 })
  const ID = new URL(sw.url()).host
  const panel = await ctx.newPage()
  await panel.setViewportSize({ width: 400, height: 760 })
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const web = await ctx.newPage()
  const cdp = await ctx.newCDPSession(web)
  /** Iconos que se ven con el ratón encima de x; [] si no sale ninguno. */
  async function iconos(x = 150) {
    await web.mouse.move(900, 600)
    await web.mouse.move(x, 150)
    await web.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))))
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true })
    const todos = (n) => [n, ...[...(n.children || []), ...(n.shadowRoots || [])].flatMap(todos)]
    const attr = (n, k) => { const i = (n.attributes || []).findIndex((a, j) => j % 2 === 0 && a === k); return i < 0 ? undefined : n.attributes[i + 1] }
    const marco = todos(root).find((n) => attr(n, 'class') === 'marco')
    if (!marco || attr(marco, 'hidden') !== undefined) return []
    return marco.children.filter((n) => attr(n, 'hidden') === undefined).map((n) => attr(n, 'aria-label'))
  }
  const TODOS = ['Guardar en una carpeta', 'Transcribir audio', 'Descargar']
  const hasta = async (esperado, que, x) => {
    let r
    for (let i = 0; i < 40; i++) { r = await iconos(x); if (JSON.stringify(r) === JSON.stringify(esperado)) return; await web.waitForTimeout(100) }
    assert.deepEqual(r, esperado, que)
  }
  const elegir = async (selector) => {
    await panel.bringToFront()
    if (!await panel.isVisible('#iconos')) await panel.click('#btn-iconos')
    await panel.click(selector)
    await web.bringToFront()
  }

  await web.goto(`${IG}/p/ABC123/`)
  await panel.click('#btn-iconos')
  assert.equal(await panel.isChecked('[name=donde][value=perfiles]'), true, 'de fábrica, solo en perfiles')
  await elegir('[name=donde][value=siempre]')
  await hasta(TODOS, 'en todas: salen los tres en cualquier página')
  await elegir('[name=donde][value=perfiles]')
  await hasta([], 'solo en perfiles: no en una publicación, sin recargar')
  await web.evaluate(() => history.pushState({}, '', '/nasa/reels/'))
  await hasta(TODOS, 'al pasar a los reels de un perfil sin recargar, salen')
  await web.evaluate(() => history.pushState({}, '', '/explore/'))
  await hasta([], 'y se van al salir del perfil')
  await web.goto('https://example.com/nasa/')
  await hasta([], 'una web cualquiera no es un perfil')

  await web.goto(`${IG}/nasa/`)
  await elegir('[name=transcribir]')
  await hasta(['Guardar en una carpeta', 'Descargar'], 'se apaga uno solo')
  await elegir('[name=transcribir]')
  await elegir('[name=guardar]')
  await elegir('[name=descargar]')
  await hasta(['Transcribir audio'], 'queda solo transcribir en un reel')
  await hasta([], 'y en una foto, sin audio, nada', 450)

  await elegir('[name=donde][value=nunca]')
  await hasta([], 'en ninguna')
  assert.equal(await panel.isDisabled('[name=guardar]'), true)
  await panel.reload()
  await panel.click('#btn-iconos')
  assert.equal(await panel.isChecked('[name=donde][value=nunca]'), true, 'el ajuste se recuerda')
  await elegir('[name=donde][value=siempre]')
  await elegir('[name=guardar]')
  await elegir('[name=descargar]')
  await hasta(TODOS, 'y todo vuelve')

  // «Bloquear sitios +18»: apagado de fábrica; al encenderlo corta por la dirección o por la etiqueta de la página.
  const leido = (url) => panel.evaluate(async (url) => {
    const [tab] = await chrome.tabs.query({ url })
    window.pestana = async () => tab
    await leer()
    return datos ? 'leída' : document.querySelector('#vacio-txt').textContent
  }, url)
  await web.goto('https://example.xxx/')
  await hasta(TODOS, 'de fábrica no se bloquea nada')
  assert.equal(await leido('https://example.xxx/*'), 'leída')
  assert.equal(await panel.isChecked('[name=sinAdultos]'), false)
  await elegir('[name=sinAdultos]')
  await hasta([], 'encendido, los iconos se van sin recargar')
  assert.match(await leido('https://example.xxx/*'), /bloqueados en Ajustes/)
  assert.match(await sw.evaluate(() => trabajoNativo({ url: 'https://example.xxx/v' }).then(() => 'pasó', (e) => e.message)), /bloqueados en Ajustes/)
  await web.goto('https://example.com/rta')
  await hasta([], 'una página con la etiqueta de adultos')
  assert.match(await leido('https://example.com/rta'), /bloqueados en Ajustes/)
  await web.goto('https://example.com/')
  await hasta(TODOS, 'el resto sigue igual')
  await panel.reload()
  await panel.waitForFunction(() => MEDIOS.sinAdultos && document.querySelector('[name=sinAdultos]').checked)
  await elegir('[name=sinAdultos]')
  await web.goto('https://example.xxx/')
  await hasta(TODOS, 'y al apagarlo, vuelven')

  if (process.argv[2]) {
    await panel.bringToFront()
    for (const [w, tema] of [[400, 'light'], [400, 'dark'], [300, 'light']]) {
      await panel.setViewportSize({ width: w, height: 760 })
      await panel.emulateMedia({ colorScheme: tema })
      await panel.screenshot({ path: join(process.argv[2], `iconos-${w}-${tema}.png`) })
      await panel.evaluate(() => { const i = document.querySelector('#iconos'); i.scrollTop = i.scrollHeight })
      await panel.screenshot({ path: join(process.argv[2], `iconos-${w}-${tema}-final.png`) })
      await panel.evaluate(() => { document.querySelector('#iconos').scrollTop = 0 })
      assert.ok(await panel.evaluate(() => document.querySelector('#btn-leer').getBoundingClientRect().right <= innerWidth), 'la cabecera cabe a ' + w)
    }
    await panel.keyboard.press('Escape')
    await panel.setViewportSize({ width: 300, height: 760 })
    await panel.screenshot({ path: join(process.argv[2], 'cabecera-300.png') })
  }
  console.log('iconos: todo bien')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
