// Genera docs/imagenes/ (portada, pantallas, paleta y anuncios), docs/assets/og.png, tienda/, los PNG de marca/logo y marca/manual/serapeo-guidelines.pdf con las capturas reales de docs/fuente/capturas/.
// Uso: PLAYWRIGHT_DIR=<carpeta con playwright> node docs/fuente/generar.mjs [filtro]
import { writeFile, rm, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '../..')
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR.replace(/[\\/]?$/, '/') + 'x.js')('playwright')
const filtro = process.argv[2] || ''
const AZUL = '#1735E6', TINTA = '#0B1333', CIELO = '#A9BAFF', GRIS = '#555D7A', BRUMA = '#F0F1F5', LINEA = '#E2E5EE'

const T = {
  es: { h: ['Quédate con', 'el original.'], sub: 'La foto, el vídeo o el documento que hay detrás de la página.', pie: 'Extensión de Chrome. Gratis, sin cuenta y sin anuncios.',
    casos: [['La foto abierta', 'Tachada, la copia. En azul, el original.'], ['Lo más visto, primero', 'Un canal entero, por vistas, likes o fecha.'], ['El documento abierto', 'Scribd, Google Docs, Drive o SlideShare.']],
    pal: ['Azul de sello', 'Tinta', 'Cielo', 'Gris', 'Línea', 'Bruma', 'Blanco'] },
  en: { h: ['Keep the', 'original.'], sub: 'The photo, video or document behind the page.', pie: 'Chrome extension. Free, no account, no ads.',
    casos: [['The open photo', 'Struck out, the copy. In blue, the original.'], ['Most viewed first', 'A whole channel, by views, likes or date.'], ['The open document', 'Scribd, Google Docs, Drive or SlideShare.']],
    pal: ['Seal blue', 'Ink', 'Sky', 'Grey', 'Line', 'Mist', 'White'] },
}
const COLORES = [[AZUL, '#fff', 3], [TINTA, '#fff', 2], [CIELO, TINTA, 1], [GRIS, '#fff', 1], [LINEA, TINTA, 1], [BRUMA, TINTA, 1], ['#FFFFFF', TINTA, 1]]
const CSS = `@font-face{font-family:Archivo;src:url(../../extension/fonts/archivo.woff2);font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:100%;height:100%;overflow:hidden}
body{position:relative;background:#fff;color:${TINTA};font:400 32px/1.35 Archivo,sans-serif;-webkit-font-smoothing:antialiased}
h1,h2{font-weight:800;letter-spacing:-.06em;line-height:.88}
.a{position:absolute}.p{position:absolute;overflow:hidden;box-shadow:0 0 0 1px rgb(11 19 51/.08),0 50px 100px -20px rgb(0 8 60/.55)}.p img{display:block;width:100%}`
const pagina = (l, css, cuerpo) => `<!doctype html><html lang="${l}"><meta charset="utf-8"><style>${CSS}${css}</style><body>${cuerpo}</body></html>`
const logo = (alto, cual = 'serapeo') => `<img src="../../marca/logo/${cual}.svg" style="height:${alto}px;display:block" alt="">`
const panel = (n, x, y, w) => `<div class="p" style="left:${x}px;top:${y}px;width:${w}px;border-radius:${w * .05}px"><img src="capturas/${n}.webp"></div>`
// El pliego: la hoja con una esquina redonda, la forma de la marca.
const pliego = (x, y, w, h, r, c, dentro = '', extra = '') => `<div class="a" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r * .12}px ${r}px ${r * .12}px ${r * .12}px;background:${c};${extra}">${dentro}</div>`
const doc = (x, y, w, ext, titulo, c = '#fff', t = AZUL) => pliego(x, y, w, w * 1.28, w * .2, c, `<b class="a" style="left:9%;top:7%;font-size:${w * .3}px;line-height:.9;font-weight:800;letter-spacing:-.07em">${ext}</b><b class="a" style="left:9%;right:9%;bottom:7%;font-size:${w * .09}px;line-height:1.05;letter-spacing:-.04em">${titulo}</b>`, `color:${t}`)

const portada = (l) => pagina(l, `body{background:${AZUL};color:#fff}h1{font-size:236px;line-height:.94;white-space:nowrap}`, `<div class="a" style="left:110px;top:104px">${logo(120, 'serapeo-sobre-azul')}</div>
${doc(1395, 660, 440, 'PDF', 'Manual de Excel Básico')}${panel('wikipedia-panel', 1860, 130, 440)}
<div class="a" style="left:104px;bottom:104px;width:1300px"><h1>${T[l].h.join('<br>')}</h1><p style="margin-top:52px;font-size:44px;line-height:1.2;max-width:900px">${T[l].sub}</p><p style="margin-top:26px;font-size:30px;color:#dfe5ff">${T[l].pie}</p></div>`)
const pantallas = (l) => pagina(l, 'h2{font-size:64px;letter-spacing:-.05em;margin-bottom:18px}', T[l].casos.map(([h, p], i) => pliego(60 + i * 770, 60, 740, 1120, 110, [AZUL, CIELO, BRUMA][i], `<div style="padding:62px 56px 0"><h2>${h}</h2><p style="font-size:30px">${p}</p></div>${panel(['wikipedia-panel', 'orden-panel', 'scribd-panel'][i], 105, 320, 530)}`, `overflow:hidden;color:${i ? TINTA : '#fff'}`)).join(''))
const paleta = (l) => pagina(l, 'body{display:flex}.k{display:flex;flex-direction:column;justify-content:flex-end;padding:26px 22px}.k b{font-size:27px;font-weight:700;letter-spacing:-.03em;white-space:nowrap}.k span{font-size:20px}', COLORES.map(([c, f, n], i) => `<div class="k" style="flex:${n};background:${c};color:${f}"><b>${T[l].pal[i]}</b><span>${c}</span></div>`).join(''))
const anuncio = (w, h, t) => pagina('es', `body{background:${AZUL};color:#fff}h1{font-size:${t}px;line-height:.94;margin:64px 0 30px}`, `${doc(-40, Math.max(h - w * .46, h * .7), w * .46, 'PDF', '')}${panel('wikipedia-panel', w * .4, Math.max(h * .55, h - w * 1.02), w * .54)}<div class="a" style="left:72px;top:72px">${logo(84, 'serapeo-sobre-azul')}<h1>${T.es.h.join('<br>')}</h1><p style="font-size:36px;line-height:1.2;max-width:${w - 200}px">${T.es.sub}</p></div>`)
const og = (l) => pagina(l, `body{background:${AZUL};color:#fff}h1{font-size:128px;line-height:.94;margin:92px 0 30px;white-space:nowrap}`, `${panel('wikipedia-panel', 870, 44, 268)}<div class="a" style="left:60px;top:56px">${logo(66, 'serapeo-sobre-azul')}<h1>${T[l].h.join('<br>')}</h1><p style="font-size:30px;line-height:1.2;max-width:600px">${T[l].sub}</p></div>`)
// La tienda no admite YouTube: solo capturas de Wikipedia, Drive y Scribd.
const promo = pagina('es', `body{background:${AZUL};color:#fff}`, `<div class="a" style="left:32px;top:88px">${logo(84, 'serapeo-sobre-azul')}<p style="margin-top:4px;font-size:25px;font-weight:700;letter-spacing:-.03em">${T.es.h.join(' ')}</p></div>`)
const ficha = (i) => { const [t, d] = [T.es.casos[0], T.es.casos[2], ['Una carpeta, entera', 'Los archivos de Drive que marques, en un ZIP.']][i]; return pagina('es', 'h2{font-size:84px;margin:0 0 24px}', `${pliego(660, 0, 700, 800, 0, [AZUL, CIELO, BRUMA][i])}${panel(['wikipedia-panel', 'scribd-panel', 'drive-panel'][i], 770, 60, 400)}<div class="a" style="left:64px;top:60px">${logo(58)}</div><div class="a" style="left:64px;bottom:72px;width:560px"><h2>${t}</h2><p>${d}</p></div>`) }

// Guía de marca: hojas de 1600 × 900
const hoja = (t, cuerpo, fondo = '#fff', color = TINTA) => `<section style="position:relative;width:1600px;height:900px;overflow:hidden;background:${fondo};color:${color};break-after:page"><h2 class="a" style="left:90px;top:80px;font-size:30px;letter-spacing:-.03em">${t}</h2>${cuerpo}</section>`
const caja = (x, y, c, dentro) => `<div class="a" style="left:${x}px;top:${y}px;width:690px;height:270px;background:${c};display:flex;align-items:center;justify-content:center;gap:40px">${dentro}</div>`
const guia = pagina('en', 'html,body{height:auto;overflow:visible}@page{size:1600px 900px;margin:0}body{-webkit-print-color-adjust:exact}li{margin:0 0 14px 1em}', [
  hoja('', `<div class="a" style="left:84px;top:300px">${logo(300, 'serapeo-sobre-azul')}<p style="margin-top:10px;font-size:40px">Brand guidelines</p></div>`, AZUL, '#fff'),
  hoja('The idea', `<h1 class="a" style="left:90px;top:220px;font-size:132px">Ships came in<br>with books and left<br>with copies.</h1><p class="a" style="left:90px;top:630px;width:1050px">Alexandria took the books from every ship: it kept the original and gave back the copy. The Serapeum held one of its libraries. The extension turns that around: the original is for you.</p>`, CIELO),
  hoja('Symbol', `<img class="a" style="left:90px;top:190px;width:600px" src="../../marca/logo/simbolo.svg"><ul class="a" style="left:800px;top:260px;width:680px"><li>An S made of two equal halves: the copy and the original.</li><li>The original is always in blue, or in sky on a blue background.</li><li>Around it, a margin as wide as the stroke.</li><li>Smallest sizes: 16 px for the icon, 70 px wide for the logo.</li><li>Do not turn it, split its halves or change their colours.</li></ul>`),
  hoja('Versions', caja(90, 200, BRUMA, logo(130)) + caja(810, 200, TINTA, logo(130, 'serapeo-oscuro')) + caja(90, 500, AZUL, logo(130, 'serapeo-sobre-azul')) + caja(810, 500, BRUMA, [128, 64, 32, 16].map((n) => `<img src="../../marca/logo/icono.svg" width="${n}">`).join(''))),
  hoja('Colour', `<div class="a" style="left:90px;top:200px;right:90px;height:400px;display:flex">${COLORES.map(([c, f, n], i) => `<div style="flex:${n};background:${c};color:${f};padding:20px;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:inset 0 0 0 1px rgb(11 19 51/.08)"><b style="font-size:20px">${T.en.pal[i]}</b><span style="font-size:17px">${c}</span></div>`).join('')}</div><p class="a" style="left:90px;top:650px;width:1300px;font-size:28px">One accent per screen: the blue, always with white on it. On a dark background, blue text turns to sky.</p>`),
  hoja('Type', `<h1 class="a" style="left:84px;top:220px;font-size:260px">Archivo</h1><p class="a" style="left:90px;top:530px;font-size:56px;font-weight:800;letter-spacing:-.05em">Headlines in 800, set tight.</p><p class="a" style="left:90px;top:620px;width:1000px">Text in 400, with a line height of 1.45. Tabular figures. SIL OFL licence.</p>`),
  hoja('The record', `<div class="a" style="left:90px;top:260px;font-size:120px;letter-spacing:-.05em;font-weight:800;line-height:1.05"><s style="color:${GRIS};font-weight:400">330×385</s><br><span style="color:${AZUL}">2369×2762</span></div><p class="a" style="left:90px;top:580px;width:760px">Struck out, what the page showed. In blue, the original. If there is no better one, nothing is struck out.</p>${panel('wikipedia-panel', 1060, 90, 420)}`),
  hoja('In use', `${doc(150, 210, 380, 'PDF', 'Manual de Excel Básico')}${panel('scribd-panel', 620, 90, 420)}${panel('orden-panel', 1090, 90, 420)}`, AZUL, '#fff'),
].join(''))

const PIEZAS = [
  ...['en', 'es'].flatMap((l) => [[`docs/imagenes/portada-${l}.png`, 2400, 1200, portada(l)], [`docs/imagenes/pantallas-${l}.png`, 2400, 1240, pantallas(l)], [`docs/imagenes/paleta-${l}.png`, 1520, 220, paleta(l)]]),
  ['docs/imagenes/anuncios/cuadrado-1080.png', 1080, 1080, anuncio(1080, 1080, 142)], ['docs/imagenes/anuncios/vertical-1080x1350.png', 1080, 1350, anuncio(1080, 1350, 160)], ['docs/imagenes/anuncios/historia-1080x1920.png', 1080, 1920, anuncio(1080, 1920, 168)],
  ['docs/assets/og.png', 1200, 630, og('en')], ['tienda/promo-440x280.png', 440, 280, promo],
  ...[0, 1, 2].map((i) => [`tienda/capturas/${i + 1}.png`, 1280, 800, ficha(i)]),
  ['marca/logo/serapeo.png', 1600, 370, pagina('es', 'body{background:none}', logo(370)), true], ['marca/logo/serapeo-oscuro.png', 1600, 370, pagina('es', 'body{background:none}', logo(370, 'serapeo-oscuro')), true],
  ['marca/logo/simbolo.png', 512, 512, pagina('es', 'body{background:none}', logo(512, 'simbolo')), true], ['marca/logo/icono-512.png', 512, 512, pagina('es', 'body{background:none}', logo(512, 'icono')), true],
]
const b = await chromium.launch({ channel: process.env.CANAL || 'msedge' }), p = await b.newPage(), tmp = join(AQUI, `_tmp-${process.pid}.html`)
const abrir = async (html) => { await writeFile(tmp, html); await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready) }
try {
  for (const [salida, w, h, html, claro] of PIEZAS.filter(([s]) => s.includes(filtro))) {
    await p.setViewportSize({ width: w, height: h }); await abrir(html)
    await mkdir(dirname(join(RAIZ, salida)), { recursive: true })
    await p.screenshot({ path: join(RAIZ, salida), omitBackground: !!claro })
  }
  if ('guia'.includes(filtro)) { await abrir(guia); await p.pdf({ path: join(RAIZ, 'marca/manual/serapeo-guidelines.pdf'), width: '1600px', height: '900px', printBackground: true }) }
} finally { await b.close(); await rm(tmp, { force: true }) }
