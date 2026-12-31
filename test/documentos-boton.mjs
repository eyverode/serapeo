// Contra los sitios de verdad: el botón flotante y las carpetas de Drive. Uso: PLAYWRIGHT_DIR=… CASO=boton|carpeta|archivo node test/documentos-boton.mjs [capturas]
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const X = join(dirname(fileURLToPath(import.meta.url)), '..', 'extension'), salida = process.argv[2], caso = process.env.CASO || 'boton'
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const URLS = {
  boton: 'https://docs.google.com/document/d/195j9eDD3ccgjQRttHhJPymLJUCOUjs-jmwTrekvdjFE/edit',
  archivo: 'https://drive.google.com/file/d/1l_5RK28JRL19wpT22B-DY9We3TVXnnQQ/view',
  carpeta: 'https://drive.google.com/drive/folders/15uNXeRBIhVvZJIhL4yTw4IsStMhUaaxl',
}
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-boton-'))
const ctx = await chromium.launchPersistentContext(perfil, { channel: process.env.CANAL || 'msedge', headless: true, acceptDownloads: true, viewport: { width: 1180, height: 860 },
  args: [`--disable-extensions-except=${X}`, `--load-extension=${X}`, '--disable-features=DisableLoadExtensionCommandLineSwitch', '--disable-blink-features=AutomationControlled'] })
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker'), ID = new URL(sw.url()).host
  const web = await ctx.newPage()
  await web.goto(URLS[caso], { waitUntil: 'domcontentloaded' })
  await web.waitForTimeout(5000)
  if (salida) await web.screenshot({ path: join(salida, `boton-${caso}.png`) })
  if (caso === 'carpeta') {
    const aux = await ctx.newPage()
    await aux.goto(`chrome-extension://${ID}/panel.html`)
    const tab = await aux.evaluate(async () => (await chrome.tabs.query({})).find((t) => t.url?.includes('drive.google.com')).id)
    const p = await ctx.newPage()
    await p.setViewportSize({ width: 400, height: 780 })
    await p.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
    await p.click('#filtros [data-f=documento]')
    await p.waitForTimeout(5000)
    if (salida) await p.screenshot({ path: join(salida, 'panel-carpeta.png') })
    const nombres = await p.locator('.tile .nombre').allTextContents()
    console.log('carpeta:', nombres.join(' | '))
    assert.ok(nombres.length, 'la carpeta enseña sus archivos')
  } else {
    // La capa es cerrada: se pulsa donde está, como lo haría una persona.
    await web.mouse.click(1070, 818)
    let d
    for (let n = 0; n < 40 && d?.state !== 'complete' && !(d?.bytesReceived > 1e6); n++) { await web.waitForTimeout(500); [d] = await sw.evaluate(() => chrome.downloads.search({ orderBy: ['-startTime'], limit: 1 })) }
    if (salida) await web.screenshot({ path: join(salida, `boton-${caso}-despues.png`) })
    console.log(caso, d?.state, d?.mime, d?.fileSize, d?.finalUrl?.slice(0, 90), d?.filename.split(/[\\/]/).slice(-2).join('/'))
    assert.ok(d?.state === 'complete' || d?.bytesReceived > 1e6, 'baja de verdad')
    if (d.state !== 'complete') await sw.evaluate((id) => chrome.downloads.cancel(id), d.id) // el de prueba pesa 500 MB
  }
} catch (e) { console.log(caso, 'FALLO', e.message.slice(0, 300)); process.exitCode = 1 } finally { await ctx.close(); await rm(perfil, { recursive: true, force: true }).catch(() => {}) }
