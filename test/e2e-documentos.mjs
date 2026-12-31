// Documentos de punta a punta, sin salir a internet: enlazados (sueltos, ZIP y Guardados), el que resulta ser una página
// de aviso, un visor por páginas como el de Scribd con una tapada, uno por láminas como el de SlideShare y los dos pegando su enlace.
// Uso: PLAYWRIGHT_DIR=<carpeta con node_modules> node test/e2e-documentos.mjs [carpeta para capturas]
import { readFile, readdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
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

// Un visor largo que carga cada página al acercarse, con letra propia y fondos, como el de verdad. Con `raro`, algo que no se puede dibujar aparte.
const vias = [] // por qué no se pudo dibujar
const LARGO = 60
const visorLargo = (raro) => `<!doctype html><meta charset="utf-8"><title>Largo | PDF</title><link rel="stylesheet" href="https://assets.prueba.net/letra.css"><style>body{margin:0;background:#ddd}.outer_page{width:640px;height:860px;margin:12px auto;background:#fff;position:relative;overflow:hidden}.t{position:absolute;white-space:nowrap;color:#123}${raro ? '.outer_page::after{content:"";position:absolute;inset:300px 40px 40px;background:#c22}' : ''}</style><h1>Manual largo</h1>
  ${Array.from({ length: LARGO }, (_, i) => `<div class="outer_page not_visible" id="outer_page_${i + 1}"></div>`).join('')}
  <script>const ver=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting||e.target.dataset.va)return;e.target.dataset.va=1;setTimeout(()=>{const n=+e.target.id.split('_').pop();e.target.innerHTML=Array.from({length:34},(_,k)=>'<span class="t" style="left:50px;top:'+(40+k*17)+'px;font:15px Propia,serif">Pagina '+n+' linea '+(k+1)+' con &amp; y «texto» para comparar</span>').join('')+'<img src="https://assets.prueba.net/foto-'+n+'.png" style="position:absolute;left:60px;top:640px;width:300px;height:180px"><div style="position:absolute;left:400px;top:640px;width:180px;height:180px;background:url(https://assets.prueba.net/foto-0.png) 0 0/90px"></div>';e.target.classList.remove('not_visible')},60)}),{rootMargin:'900px'});document.querySelectorAll('.outer_page').forEach(p=>ver.observe(p))</script>`
const LAMINAS = 85, foto = (n, w) => `https://image.slidesharecdn.com/clase-1234-${n}-${w}.jpg`
const diapos = `<!doctype html><meta charset="utf-8"><title>Fotosíntesis | PPTX</title><h1>Fotosíntesis &amp; luz</h1>${[1, 2, 3].map((n) => `<img data-testid="vertical-slide-image" src="${foto(n, 638)}" srcset="${foto(n, 320)} 320w, ${foto(n, 638)} 638w, ${foto(n, 2048)} 2048w">`).join('')}<script id="__NEXT_DATA__" type="application/json">{"props":{"pageProps":{"slideshow":{"id":"777001","totalSlides":${LAMINAS},"allowDownloads":false}}}}</script>`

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
  const letra = await readFile(join(RAIZ, 'extension/fonts', (await readdir(join(RAIZ, 'extension/fonts'))).find((f) => /woff2$/.test(f))))
  const dar = (r, contentType, body, ms = 0) => new Promise((x) => setTimeout(x, ms)).then(() => r.fulfill({ contentType, body, headers: { 'access-control-allow-origin': '*' } }))
  await ctx.route('https://assets.prueba.net/**', (r) => { const u = r.request().url(); return /css$/.test(u) ? r.fulfill({ contentType: 'text/css', body: '@font-face{font-family:Propia;src:url(/letra.woff2) format("woff2")}' }) : /woff2$/.test(u) ? dar(r, 'font/woff2', letra) : dar(r, 'image/png', png, 40) })
  await ctx.route('https://es.scribd.com/**', (r) => r.fulfill({ contentType: 'text/html', body: visorLargo(/Raro/.test(r.request().url())) }))
  const jpg = await (async () => { const g = await ctx.newPage(), b = await g.evaluate(() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1152; const x = c.getContext('2d'); for (let i = 0; i < 400; i++) { x.fillStyle = `hsl(${i * 37} 70% 60%)`; x.fillRect(i * 97 % 2048, i * 61 % 1152, 160, 90) } return c.toDataURL('image/jpeg', .9).split(',')[1] }); await g.close(); return Buffer.from(b, 'base64') })()
  // La lámina 5 no tiene el tamaño grande: tiene que servir la de 638. Cada una tarda 120 ms, como una red corriente.
  await ctx.route('https://image.slidesharecdn.com/**', (r) => (/-5-2048\.jpg$/.test(r.request().url()) ? r.fulfill({ status: 404, body: '' }) : dar(r, 'image/jpeg', jpg, 120)))
  await ctx.route('https://www.slideshare.net/**', (r) => r.fulfill({ contentType: 'text/html', body: diapos }))
  // Issuu: entre recomendados, uno que dice sus páginas y otro que solo trae portada; Academia: el PDF del autor y una página que pide cuenta.
  const ficha = (u, id, n) => `{\\"docUrl\\":\\"${u}\\",\\"documentId\\":\\"${id}\\",\\"pageCount\\":${n}}`
  await ctx.route('https://issuu.com/**', (r) => r.fulfill({ contentType: 'text/html', body: /contada/.test(r.request().url())
    ? `<!doctype html><meta charset="utf-8"><h1>Revista contada</h1><img src="https://image.isu.pub/1-aa/jpg/page_1_thumb_large.jpg"><script>self.x=[1,"[${ficha('otra/docs/ajena', '1-aa', 3)},${ficha('casa/docs/contada', '2-bb', 12)}]"]</script>`
    : '<!doctype html><meta charset="utf-8"><meta property="og:image" content="https://image.isu.pub/3-cc/jpg/page_1.jpg"><h1>Revista sin contar</h1>' }))
  const isu = []
  await ctx.route('https://image.isu.pub/**', (r) => { const [, id, n] = /pub\/([^/]+)\/jpg\/page_(\d+)/.exec(r.request().url()); isu.push(id); return id === '1-aa' || +n > (id === '2-bb' ? 12 : 37) ? r.fulfill({ status: 404, body: '' }) : dar(r, 'image/jpeg', jpg, 60) })
  await ctx.route('https://www.academia.edu/**', (r) => { const u = r.request().url(); return /attachments\/77\/|download\/77\//.test(u) ? dar(r, 'application/pdf', pdf('tesis')) : /attachments|download\//.test(u) ? r.fulfill({ contentType: 'text/html', body: '<h1>Log in</h1>' })
    : r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><h1>Tesis</h1><a href="/attachments/${/500100/.test(u) ? 77 : 88}/download_file">Descargar PDF</a>` }) })
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 }), ID = new URL(sw.url()).host
  const abrir = async (url, ancho = 400) => {
    const pagina = await ctx.newPage()
    await pagina.goto(url)
    const panel = await ctx.newPage()
    panel.setDefaultTimeout(9000)
    panel.on('console', (m) => /vía rápida/.test(m.text()) && vias.push(m.text()))
    panel.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1 })
    await panel.setViewportSize({ width: ancho, height: 760 }) // más estrecho que la página, la ventana de pruebas encoge y las fotos salen cortadas
    await panel.goto(`chrome-extension://${ID}/panel.html`)
    const tab = await panel.evaluate(async (h) => (await chrome.tabs.query({})).find((t) => t.url?.includes(h)).id, new URL(url).host)
    await panel.goto(`chrome-extension://${ID}/panel.html?tab=${tab}`)
    // chrome.downloads no pasa por ctx.route: se anota lo pedido y lo que entra en el ZIP.
    await panel.evaluate(() => {
      const real = chrome.downloads.download.bind(chrome.downloads), crear = ZIP.crear
      window.__pedidas = []; window.__zip = []; window.__pdf = ''
      chrome.downloads.download = async (o) => {
        window.__pedidas.push(o.filename)
        if (o.url.startsWith('blob:')) { const b = await (await fetch(o.url)).blob(); if (/\.pdf$/.test(o.filename)) window.__pdf = await b.text(); window.__archivo = await new Promise((x) => { const l = new FileReader(); l.onload = () => x(l.result.split(',')[1]); l.readAsDataURL(b) }) }
        return real(/^http/.test(o.url) ? { ...o, url: URL.createObjectURL(new Blob(['local'])) } : o)
      }
      ZIP.crear = (a) => { window.__zip = a.map((x) => x.nombre); return crear(a) }
    })
    return { pagina, panel }
  }
  const captura = (p, n) => process.argv[2] && p.screenshot({ path: join(process.argv[2], `${n}.png`) })
  const estado = (p, r) => p.waitForFunction((r) => new RegExp(r).test(document.querySelector('#estado').textContent), r, { timeout: 20000 })

  // Tres partes que no dependen entre sí, para lanzarlas a la vez: PARTE=1, 2 o 3. Sin PARTE, todas.
  const toca = (n) => !process.env.PARTE || process.env.PARTE === String(n)
  if (toca(1)) {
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
  }

  const pulsar = async (panel, pagina, ext, paginas = '') => {
    await panel.waitForSelector('#documento:not([hidden])')
    await panel.evaluate(([e, n]) => { localStorage.formatoDoc = e; const c = document.querySelector('#documento-paginas input'); c.value = n; c.dispatchEvent(new Event('input')); document.querySelector('#estado').textContent = '' }, [ext, paginas])
    await pagina.bringToFront()
    const t = Date.now()
    await panel.evaluate(() => document.querySelector('#documento-btn').click())
    await panel.waitForFunction(() => /Guardado|No se pudo|cancelada/.test(document.querySelector('#estado').textContent), null, { timeout: 90000 })
    const r = await panel.evaluate(() => ({ nombre: window.__pedidas.at(-1), dicho: document.querySelector('#estado').textContent, datos: window.__archivo }))
    const s = (Date.now() - t) / 1000, f = Buffer.from(r.datos || '', 'base64')
    if (process.argv[2]) await writeFile(join(process.argv[2], `salida-${process.pid}-${ext}-${(paginas || 'todo').replace(/\W+/g, '_')}-${r.nombre?.includes('Raro') ? 'raro' : 'n'}.${ext}`), f)
    console.log(vias.splice(0).join(' ') || 'rápida', `${ext} ${paginas || 'todo'}: ${s.toFixed(1)} s · ${(f.length / 1e6).toFixed(1)} MB · ${r.dicho}`)
    return { ...r, s, f }
  }
  const hojasPdf = (f) => f.toString('latin1').match(/\/Type ?\/Page\b/g)?.length

  if (toca(2)) {
  // 5 · Un visor largo: la vía rápida dibuja las 60 páginas; se mide lo que tarda.
  const { panel: p3, pagina: g3 } = await abrir('https://es.scribd.com/document/700100/Manual-largo', 1000)
  const largo = await pulsar(p3, g3, 'pdf')
  assert.equal(hojasPdf(largo.f), LARGO)
  assert.ok(largo.s < 20, `60 páginas en ${largo.s} s`)
  const unas = await pulsar(p3, g3, 'pdf', '2-4, 60')
  assert.equal(hojasPdf(unas.f), 4)
  assert.match(unas.nombre, /\(4 de 60\)\.pdf$/)
  const texto = (await pulsar(p3, g3, 'txt', '3')).f.toString()
  assert.match(texto, /^— 3 —\nPagina 3 linea 1 con & y «texto»/)
  await p3.evaluate(() => { const c = document.querySelector('#documento-paginas input'); c.value = '99'; c.dispatchEvent(new Event('input')) })
  assert.ok(await p3.isDisabled('#documento-btn'), 'una página que no existe no se pide')
  await captura(p3, 'paginas')

  // 6 · Si el dibujo no sale como la página, se fotografía: nunca se entrega algo distinto de lo que se ve.
  await p3.close(); await g3.close() // el panel busca su pestaña por el dominio, y aquí se repite
  const { panel: p4, pagina: g4 } = await abrir('https://es.scribd.com/document/700200/Raro', 1000)
  const raro = await pulsar(p4, g4, 'pdf', '1-6')
  assert.equal(hojasPdf(raro.f), 6)
  await p4.close(); await g4.close()
  }

  if (toca(3)) {
  // 7 · Láminas: tres formatos, y la que no tiene tamaño grande entra igual.
  const { panel: p5, pagina: g5 } = await abrir('https://www.slideshare.net/slideshow/fotosintesis/777001')
  await captura(p5, 'laminas')
  await p5.click('#filtros [data-f="documento"]')
  assert.equal(await p5.getAttribute('#filtros [data-f="documento"]', 'data-n'), '1', 'el que está abierto cuenta')
  assert.ok(await p5.isVisible('#abierto'), 'y su hoja sale también en esa pestaña')
  await p5.click('#filtros [data-f="pantalla"]')
  for (const e of ['pdf', 'pptx', 'zip']) { const r = await pulsar(p5, g5, e); assert.match(r.dicho, /^Guardado/); assert.ok(r.s < 8, `${LAMINAS} láminas en ${r.s} s`); if (e === 'pdf') assert.equal(hojasPdf(r.f), LAMINAS) }

  // 8 · Pegando el enlace, sin abrirlo.
  // Una pestaña que abre la extensión carga antes de que la prueba la intercepte: nace en blanco y luego va a su dirección, sin salir a internet.
  await p5.evaluate(() => { const real = chrome.tabs.create.bind(chrome.tabs); chrome.tabs.create = async ({ url, ...o }) => { const t = await real({ ...o, url: 'about:blank' }); await new Promise((r) => setTimeout(r, 800)); return chrome.tabs.update(t.id, { url }) } })
  await p5.setViewportSize({ width: 1000, height: 760 })
  await p5.click('#btn-enlaces')
  await p5.fill('#enlaces-txt', 'https://www.slideshare.net/slideshow/fotosintesis/777001\nhttps://es.scribd.com/document/700100/Manual-largo')
  await p5.evaluate(() => { localStorage.formatoDoc = 'pdf'; document.querySelector('#estado').textContent = '' })
  await p5.evaluate(() => document.querySelector('#enlaces-btn').click())
  await p5.waitForFunction(() => /en Descargas\/Serapeo/.test(document.querySelector('#estado').textContent), null, { timeout: 60000 })
  console.log('pegados:', await p5.textContent('#estado'), await p5.evaluate(() => window.__pedidas.slice(-2)))
  assert.match(await p5.textContent('#estado'), /^2 archivos/)
  await p5.close(); await g5.close()

  // 9 · Issuu y Academia.
  for (const [url, hojas] of [['https://issuu.com/casa/docs/contada', 12], ['https://issuu.com/casa/docs/sin_contar', 37]]) {
    const { panel, pagina } = await abrir(url)
    await panel.waitForFunction((n) => document.querySelector('#documento-sitio').textContent.includes(`${n} páginas`), hojas)
    const r = await pulsar(panel, pagina, 'pdf')
    assert.equal(hojasPdf(r.f), hojas)
    await panel.close(); await pagina.close()
  }
  assert.ok(!isu.includes('1-aa') || isu.filter((x) => x === '1-aa').length === 1, 'del recomendado solo se pide su portada, y la pide la página')
  for (const [n, sale] of [['500100', /^Guardado/], ['500200', /No se pudo|sesión|cuenta/]]) {
    const { panel, pagina } = await abrir(`https://www.academia.edu/${n}/Tesis`)
    const r = await pulsar(panel, pagina, 'pdf').catch((e) => ({ dicho: e.message }))
    console.log('academia', n, r.dicho)
    assert.match(r.dicho, sale)
    await panel.close(); await pagina.close()
  }
  }
  console.log('E2E DOCUMENTOS OK')
} finally {
  await ctx.close()
  await rm(perfil, { recursive: true, force: true }).catch(() => {})
}
