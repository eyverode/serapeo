// Contra los sitios de verdad, con la extensión cargada. Uso: PLAYWRIGHT_DIR=… node test/documentos-real.mjs [carpeta de salida]
// Cada caso abre su propio navegador, así que pueden ir a la vez: CASO=google|scribd|slideshare|enlaces.
import { mkdtemp, rm, copyFile, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), salida = process.argv[2]
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const CASOS = {
  google: 'https://docs.google.com/document/d/195j9eDD3ccgjQRttHhJPymLJUCOUjs-jmwTrekvdjFE/edit',
  scribd: process.env.SCRIBD || 'https://www.scribd.com/document/603408794/Manual-Excel-Basico',
  slideshare: 'https://www.slideshare.net/slideshow/python-basics-59573634/59573634',
  enlaces: 'https://arxiv.org/abs/1706.03762',
}
const caso = process.env.CASO || 'google', perfil = await mkdtemp(join(tmpdir(), 'serapeo-real-')), t0 = Date.now()
const ctx = await chromium.launchPersistentContext(perfil, { channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1180, height: 860 },
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch', '--disable-blink-features=AutomationControlled'] })
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker'), ID = new URL(sw.url()).host
  const panel = await ctx.newPage()
  await panel.goto(`chrome-extension://${ID}/panel.html`)
  const web = await ctx.newPage()
  await web.goto(CASOS[caso], { waitUntil: 'domcontentloaded' })
  await web.waitForTimeout(4000)
  const tab = await panel.evaluate(async (h) => (await chrome.tabs.query({})).find((t) => t.url?.includes(h)).id, new URL(CASOS[caso]).host)
  // El panel, en su ventana: la pestaña tiene que seguir a la vista para fotografiarla.
  await panel.evaluate((u) => chrome.windows.create({ url: u, width: 420, height: 800 }), `panel.html?tab=${tab}`)
  let p
  for (let n = 0; n < 40 && !p; n++) { p = ctx.pages().find((x) => x.url().includes(`?tab=${tab}`)); await web.waitForTimeout(150) }
  p.on('pageerror', (e) => console.log('ERROR', e.message))
  await p.waitForSelector('#documento:not([hidden])', { timeout: 15000 })
  console.log(caso, '·', await p.textContent('#documento-titulo'), '·', await p.textContent('#documento-sitio'), '·', await p.textContent('#documento-btn'))
  if (salida) { await p.screenshot({ path: join(salida, `panel-${caso}.png`) }); await web.screenshot({ path: join(salida, `web-${caso}.png`) }) }
  await p.click('#documento-btn')
  await p.waitForFunction(() => /Guardado en|No se pudo|cancelada/.test(document.querySelector('#estado').textContent), null, { timeout: Number(process.env.TOPE) || 55000 })
  console.log(await p.textContent('#estado'), `${((Date.now() - t0) / 1000).toFixed(0)} s`)
  const [d] = await p.evaluate(() => chrome.downloads.search({ orderBy: ['-startTime'], limit: 1 }))
  assert.equal(d?.state, 'complete')
  console.log(d.filename.split(/[\\/]/).slice(-3).join('/'), d.mime, (await stat(d.filename)).size)
  if (salida) await copyFile(d.filename, join(salida, `${caso}.pdf`))
} catch (e) { console.log(caso, 'FALLO', e.message.slice(0, 400)); process.exitCode = 1 } finally { await ctx.close(); await rm(perfil, { recursive: true, force: true }).catch(() => {}) }
