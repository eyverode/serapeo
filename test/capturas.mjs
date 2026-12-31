// Capturas reales para el README: Serapeo cargado en Edge sobre webs públicas (página + panel).
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/capturas.mjs <carpeta-salida> [wikipedia|youtube|gifs|scribd|drive|orden|lote]
import { mkdtemp, rm, mkdir, writeFile, cp } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const SALIDA = resolve(process.argv[2] || join(RAIZ, 'test', 'capturas'))
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const SITIOS = [
  // Visor de imágenes abierto sobre el artículo: Serapeo debe poner esa foto primero.
  { nombre: 'wikipedia', url: 'https://en.wikipedia.org/wiki/Indian_peafowl', preparar: async (p) => {
    await p.waitForLoadState('load'); await p.waitForTimeout(2000) // antes, el clic abre la ficha del archivo y no el visor
    await p.locator('figure a.mw-file-description img').first().click()
    await p.waitForSelector('.mw-mmv-image img', { timeout: 15000 }); await p.waitForTimeout(6000)
  } },
  { nombre: 'youtube', url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', preparar: async (p) => {
    await p.waitForTimeout(6000)
    await p.evaluate(() => { const c = document.querySelector('#country-code'); if (c) c.style.display = 'none' })
  } },
  { nombre: 'gifs', url: 'https://commons.wikimedia.org/wiki/Category:Animated_GIF_files', preparar: async (p) => p.waitForTimeout(3000) },
  // Un documento abierto en su visor, y una carpeta de Drive con archivos de varios tipos.
  { nombre: 'scribd', url: 'https://www.scribd.com/document/603408794/Manual-Excel-Basico', preparar: async (p) => p.waitForTimeout(4000) },
  { nombre: 'drive', url: 'https://drive.google.com/drive/folders/15uNXeRBIhVvZJIhL4yTw4IsStMhUaaxl', preparar: async (p) => p.waitForTimeout(4000), ver: async (panel) => { await panel.click('[data-f="documento"]'); await panel.click('#btn-elegir'); await panel.click('#menu [data-v="todo"]') } },
  // Un canal entero, de más a menos visto.
  { nombre: 'orden', url: 'https://www.youtube.com/@BlenderOfficial/videos', baja: 9000, preparar: async (p) => p.waitForTimeout(4000), ver: async (panel) => { await panel.click('[data-f="video"]'); await panel.evaluate(() => afinar(true)); await panel.click('#btn-orden'); await panel.click('#menu [data-v="vistas"]'); await panel.click('#btn-elegir'); await panel.click('#menu [data-v="10"]') } },
  // Una galería completa, solo un formato.
  { nombre: 'lote', url: 'https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland', baja: 14000, preparar: async (p) => p.waitForTimeout(3000), ver: async (panel) => { await panel.click('[data-f="imagen"]'); await panel.evaluate(() => afinar(true)); await panel.click('#formatos [data-formato="jpg"]'); await panel.click('#btn-elegir'); await panel.click('#menu [data-v="todo"]') } },
]

await mkdir(SALIDA, { recursive: true })
const perfil = await mkdtemp(join(tmpdir(), 'serapeo-cap-'))
// Un perfil nuevo no ve el motor registrado en el del usuario (Linux): se copia su registro.
await cp(join(homedir(), '.config/google-chrome/NativeMessagingHosts/com.keepit.json'), join(perfil, 'NativeMessagingHosts/com.keepit.json')).catch(() => {})
const ctx = await chromium.launchPersistentContext(perfil, {
  channel: process.env.CANAL || 'msedge', colorScheme: process.env.TEMA || 'light', headless: true, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, locale: 'es-ES',
  args: [`--disable-extensions-except=${RAIZ}/extension`, `--load-extension=${RAIZ}/extension`, '--disable-features=DisableLoadExtensionCommandLineSwitch', '--disable-blink-features=AutomationControlled'],
})
try {
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker')
  const ID = new URL(sw.url()).host
  for (const s of SITIOS.filter((x) => !process.argv[3] || x.nombre === process.argv[3])) {
    const pagina = await ctx.newPage()
    await pagina.goto(s.url, { waitUntil: 'domcontentloaded' })
    await s.preparar(pagina).catch((e) => console.log(s.nombre, 'preparar:', e.message.split('\n')[0]))
    await pagina.screenshot({ path: join(SALIDA, `${s.nombre}-pagina.png`) })
    const panel = await ctx.newPage()
    await panel.setViewportSize({ width: 420, height: 800 })
    await panel.goto(`chrome-extension://${ID}/panel.html`)
    const tabId = await panel.evaluate(async (u) => (await chrome.tabs.query({})).find((t) => t.url?.includes(u)).id, new URL(s.url).host.replace(/^www/, '')) // con idioma, scribd.com pasa a es.scribd.com
    await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tabId}`)
    await panel.waitForSelector('#grid-foco .tile, #grid-resto .tile, #vacio:not([hidden]), #abierto:not([hidden])', { timeout: 15000 })
    await panel.waitForFunction(() => [...document.querySelectorAll('#grid-foco img')].every((i) => i.complete), null, { timeout: 40000 }).catch(() => {})
    if (s.baja) { // la página baja sola y luego se ordena o se filtra
      await panel.click('[data-f="todo"]')
      await pagina.bringToFront()
      await panel.evaluate(() => recorrer({}))
      await panel.waitForFunction(() => datos.recorriendo, null, { timeout: 5000 }).catch(() => {})
      await panel.waitForFunction(() => !datos.recorriendo, null, { timeout: s.baja }).catch(() => panel.evaluate(() => document.querySelector('#btn-recorrer').click()))
      await panel.waitForTimeout(4000)
      await panel.bringToFront()
      await s.ver(panel)
    }
    if (s.ver && !s.baja) await s.ver(panel)
    await panel.waitForTimeout(3000) // miniaturas (JPEG progresivos)
    await panel.screenshot({ path: join(SALIDA, `${s.nombre}-panel.png`) })
    if (s.nombre === 'youtube') { // una descarga real a medias, y se cancela (necesita el motor instalado)
      await panel.click('#motor-btn')
      await panel.waitForFunction(() => /^[2-9]\d%/.test(document.querySelector('#barra-i').style.width), null, { timeout: 120000, polling: 50 })
        .then(() => panel.screenshot({ path: join(SALIDA, 'youtube-bajando.png') }))
        .catch(async () => console.log('descarga:', await panel.textContent('.pie')))
      await panel.click('#btn-cancelar').catch(() => {})
      await panel.waitForTimeout(2000)
    }
    if (s.nombre === 'lote') { // descarga real de diez originales: a medias y terminada
      await panel.click('#btn-elegir'); await panel.click('#menu [data-v="10"]')
      await panel.waitForTimeout(400)
      await panel.screenshot({ path: join(SALIDA, 'lote-diez.png') })
      await panel.click('#btn-bajar')
      await panel.waitForFunction(() => /^[3-9]\d%/.test(document.querySelector('#barra-i').style.width), null, { timeout: 60000, polling: 50 }).catch(() => {})
      await panel.screenshot({ path: join(SALIDA, 'lote-bajando.png') })
      await panel.waitForSelector('#bajada.ok', { timeout: 60000 }).then(() => panel.screenshot({ path: join(SALIDA, 'lote-listo.png') })).catch(() => console.log('lote sin terminar'))
    }
    const datos = await panel.evaluate('datos')
    await writeFile(join(SALIDA, `${s.nombre}-datos.json`), JSON.stringify(datos))
    console.log(s.nombre, '·', datos?.items.length, 'medios ·', datos?.items.filter((i) => i.foco).length, 'abiertos ·', datos?.enlace?.nombre || 'sin vídeo')
    await panel.close(); await pagina.close()
  }
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true })
}
