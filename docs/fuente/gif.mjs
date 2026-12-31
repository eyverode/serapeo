// Graba docs/imagenes/demo.gif: el panel real sobre una carpeta pública de Google Drive, de abrirla a tener el ZIP. Necesita ffmpeg.
// Uso: PLAYWRIGHT_DIR=<carpeta con playwright> node docs/fuente/gif.mjs
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, '')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const tmp = await mkdtemp(join(tmpdir(), 'serapeo-gif-'))
const ctx = await chromium.launchPersistentContext(join(tmp, 'perfil'), {
  channel: process.env.CANAL || 'msedge', headless: true, viewport: { width: 400, height: 720 }, deviceScaleFactor: 1.5, locale: 'es-ES', colorScheme: 'light',
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch'],
})
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker'), ID = new URL(sw.url()).host
  const pagina = await ctx.newPage()
  await pagina.setViewportSize({ width: 1280, height: 800 })
  await pagina.goto('https://drive.google.com/drive/folders/15uNXeRBIhVvZJIhL4yTw4IsStMhUaaxl', { waitUntil: 'load' })
  await pagina.waitForTimeout(3000)
  const p = await ctx.newPage()
  await p.goto(`chrome-extension://${ID}/panel.html`)
  const id = await p.evaluate(async () => (await chrome.tabs.query({})).find((t) => t.url?.includes('drive.google')).id)
  await p.goto(`chrome-extension://${ID}/panel.html?tab=${id}`)
  await p.waitForSelector('.tile')
  await p.waitForTimeout(1500)
  await p.evaluate(() => {
    const c = document.createElement('div')
    c.id = 'raton'; c.popover = 'manual'
    c.style.cssText = 'position:fixed;inset:0 auto auto 0;margin:-13px;width:26px;height:26px;border:3px solid #fff;border-radius:50%;background:#0b1333;box-shadow:0 3px 12px #0006;pointer-events:none;transition:transform .45s cubic-bezier(.4,0,.1,1),scale .12s;transform:translate(330px,560px)'
    document.body.append(c); c.showPopover()
  })
  const cuadros = []
  let grabando = true
  const grabar = (async () => { while (grabando) { const a = join(tmp, `${cuadros.length}.png`.padStart(8, '0')); cuadros.push([a, Date.now()]); await p.screenshot({ path: a }) } cuadros.push([null, Date.now()]) })()
  const pulsar = async (s, pausa = 650) => {
    const r = await p.locator(s).first().boundingBox()
    // Volver a enseñarlo lo deja por encima del menú que se acabe de abrir.
    await p.evaluate(([x, y]) => { const c = document.querySelector('#raton'); c.hidePopover(); c.showPopover(); c.offsetWidth; c.style.transform = `translate(${x}px,${y}px)` }, [r.x + r.width / 2, r.y + r.height / 2])
    await p.waitForTimeout(520)
    await p.evaluate(() => { const c = document.querySelector('#raton'); c.style.scale = '.7'; setTimeout(() => { c.style.scale = '1' }, 130) })
    await p.locator(s).first().click()
    await p.waitForTimeout(pausa)
  }
  await p.waitForTimeout(700)
  await pulsar('#filtros [data-f="documento"]', 900)
  await pulsar('#btn-elegir'); await pulsar('#menu [data-v="todo"]', 900)
  await pulsar('#btn-bajar', 0)
  await p.waitForSelector('#bajada.ok', { timeout: 40000 })
  await p.waitForTimeout(2200)
  grabando = false; await grabar
  await writeFile(join(tmp, 'lista.txt'), cuadros.slice(0, -1).map(([a, t], i) => `file '${a}'\nduration ${(cuadros[i + 1][1] - t) / 1000}`).join('\n'))
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'lista.txt'), '-filter_complex', 'fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', join(RAIZ, 'docs/imagenes/demo.gif')])
  console.log(cuadros.length, 'cuadros')
} finally { await ctx.close(); await rm(tmp, { recursive: true, force: true }) }
