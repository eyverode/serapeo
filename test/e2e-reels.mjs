// Reels: la pestaña de un perfil (portadas como fondo CSS, sin <img>) y el feed aislado, donde la dirección cambia con cada uno.
// Instagram simulado con la forma de sus datos reales. Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-reels.mjs [carpeta de capturas]
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const png = await readFile(join(RAIZ, 'extension/iconos/serapeo-128.png'))
const LOTE = 12, TOTAL = 96, codigo = (n) => `DhBH${String(n).padStart(3, '0')}Rq5a`
const datosDe = (feed) => (n) => ({ code: codigo(n), like_count: 5, media_type: 2, product_type: 'clips', user: { username: 'ana' }, play_count: 1000 * (n + 1), display_uri: `https://cdn.prueba.net/${n}.png`,
  ...(feed && { taken_at: 1797000000 - n * 86400, video_dash_manifest: `<MPD mediaPresentationDuration="PT${10 + n}.4S">`, video_versions: [{ width: 1080, url: `https://cdn.prueba.net/${n}.mp4` }] }) })
const tanda = (k, feed) => ({ media: Array.from({ length: LOTE }, (_, i) => datosDe(feed)(k * LOTE + i)) })
const pestana = `<!doctype html><title>ana</title><div id="g" style="display:grid;grid-template-columns:repeat(4,240px)"></div><script>
  let k = 0, ocupado = false
  const mas = async () => {
    if (ocupado || k * ${LOTE} >= ${TOTAL}) return; ocupado = true
    const d = await (await fetch('/graphql/query?k=' + k++)).json(); ocupado = false
    for (const m of d.media) g.insertAdjacentHTML('beforeend', '<a href="/ana/reel/' + m.code + '/"><div style="height:400px;background-image:url(&quot;' + m.display_uri + '&quot;)"></div></a>')
  }
  addEventListener('scroll', () => { if (scrollY + innerHeight > document.body.offsetHeight - 300) mas() }); mas()
</script>`
const feed = `<!doctype html><title>Reels</title><div id="c" style="height:100vh;overflow-y:scroll;scroll-snap-type:y mandatory"></div><script>
  let k = 0, ocupado = false; const cods = []
  const mas = async () => {
    if (ocupado || k * ${LOTE} >= ${TOTAL}) return; ocupado = true
    const d = await (await fetch('/graphql/query?feed=1&k=' + k++)).json(); ocupado = false
    for (const m of d.media) { cods.push(m.code); c.insertAdjacentHTML('beforeend', '<div style="height:100vh;scroll-snap-align:start"><video width="400" height="700"></video></div>') }
    poner()
  }
  const poner = () => { const n = Math.round(c.scrollTop / innerHeight); if (cods[n]) history.replaceState(0, '', '/reels/' + cods[n] + '/'); if (n > cods.length - 4) mas() }
  c.addEventListener('scroll', poner); mas()
</script>`
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-reels-'))
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: { width: 1280, height: 800 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
const captura = (p, n) => process.argv[2] && p.screenshot({ path: join(process.argv[2], `${n}.png`), animations: 'disabled' })
try {
  let pedidas = 0
  await ctx.route('https://www.instagram.com/**', (r) => {
    const u = new URL(r.request().url())
    if (u.pathname.startsWith('/graphql')) { pedidas++; return r.fulfill({ json: tanda(Number(u.searchParams.get('k')), u.searchParams.has('feed')) }) }
    return r.fulfill({ contentType: 'text/html', body: u.pathname.startsWith('/reels') ? feed : pestana })
  })
  await ctx.route('https://cdn.prueba.net/**', (r) => r.fulfill({ contentType: 'image/png', body: png }))
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 }), ID = new URL(sw.url()).host
  const abrir = async (url) => {
    const pagina = await ctx.newPage()
    await pagina.goto(url)
    const panel = await ctx.newPage()
    panel.setDefaultTimeout(8000)
    await panel.setViewportSize({ width: 400, height: 760 })
    await panel.goto(`chrome-extension://${ID}/panel.html`)
    const tab = await panel.evaluate(async () => (await chrome.tabs.query({ url: 'https://www.instagram.com/*' })).at(-1).id)
    await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
    await panel.waitForFunction(() => datos)
    await pagina.bringToFront()
    return { pagina, panel }
  }
  const menu = (panel, boton, v) => panel.evaluate(([b, v]) => { document.querySelector(b).click(); document.querySelector(`#menu [data-v="${v}"]`).click() }, [boton, v])
  const quieto = (panel, n) => panel.waitForFunction((n) => !datos.recorriendo && datos.cuantas >= n, n, { timeout: 30000, polling: 200 })
  const videos = (panel) => panel.evaluate(() => visibles().filter((i) => i.tipo === 'video').length)

  // 1 · Pestaña de reels: se ven, se cargan solo los pedidos y se ordenan por vistas; la fecha sale del propio código.
  {
    const { pagina, panel } = await abrir('https://www.instagram.com/ana/reels/')
    assert.equal(await panel.isVisible('#btn-recorrer'), true, 'cargar está a mano sin cambiar de filtro')
    await menu(panel, '#btn-recorrer', 50)
    await quieto(panel, 50)
    const n = await videos(panel)
    assert.ok(n >= 50 && n < 75, `unos 50, no ${n}`)
    assert.ok(pedidas < 7, `la web pidió solo lo necesario: ${pedidas} tandas`)
    assert.equal(await pagina.evaluate(() => scrollY), 0)
    await menu(panel, '#btn-orden', 'vistas')
    assert.equal(await panel.evaluate(() => visibles()[0].vistas), n * 1000)
    assert.ok(await panel.evaluate(() => visibles().every((i) => i.fecha > 1.7e12)))
    // Instagram no manda aquí la duración: se dice y no se deja elegir.
    await panel.evaluate(() => document.querySelector('#btn-tramo').click())
    assert.match(await panel.textContent('#menu'), /Instagram no da la duración en esta pestaña/)
    assert.equal(await panel.locator('#menu [data-v="1"]').isDisabled(), true)
    await captura(panel, 'reels-pestana')
    await panel.keyboard.press('Escape')
    await menu(panel, '#btn-recorrer', 'todo')
    await quieto(panel, TOTAL)
    assert.equal(await videos(panel), TOTAL)
    // La fecha para la carga: con los datos del feed, más abajo.
    await pagina.close(); await panel.close()
  }

  // 2 · Feed aislado: la dirección cambia con cada reel y la lista sigue siendo la misma.
  {
    const { pagina, panel } = await abrir('https://www.instagram.com/reels/')
    await panel.waitForFunction(() => datos.cuantas >= 12, null, { polling: 200 })
    await menu(panel, '#btn-recorrer', 50)
    await quieto(panel, 50)
    const n = await videos(panel)
    assert.ok(n >= 50 && n < 75, `unos 50, no ${n}`)
    assert.equal(await panel.evaluate(() => new Set(datos.items.filter((i) => i.tipo === 'video').map((i) => i.post)).size), n, 'el que suena no sale dos veces')
    await menu(panel, '#btn-tramo', 1)
    assert.deepEqual(await panel.evaluate(() => visibles().map((i) => Math.round(i.duracion)).sort()), [10, 11, 12, 13, 14, 15])
    await menu(panel, '#btn-orden', 'largos')
    assert.equal(await panel.locator('.tile .dato').first().textContent(), '0:15')
    await panel.evaluate(() => { elegidos.clear(); elegidos.add(visibles()[0].url); tocado = true }) // el reel abierto ya venía elegido
    await pagina.evaluate(() => { c.scrollTo({ top: innerHeight * 3, behavior: 'instant' }) })
    await panel.evaluate(() => leer())
    assert.equal(await panel.evaluate(() => elegidos.size), 1, 'cambiar de reel no borra lo elegido')
    await captura(panel, 'reels-feed')
    await panel.setViewportSize({ width: 300, height: 760 })
    assert.ok(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desborde a 300')
  }
  console.log('E2E REELS OK')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
