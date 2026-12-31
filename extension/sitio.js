// Un sitio entero desde su dirección: abre cada sección en una ventana propia, la recorre y guarda un ZIP por página con su
// captura, sus originales por secciones y sus escenas de scroll. Baja solo lo que la web entrega a cualquiera que la visita.
const M = MEDIOS, C = CAPTURA
const $ = (s) => document.querySelector(s)
const PARALELAS = 12, MAX_ARCHIVO = 500 * 1048576, MAX_ZIP = 1024 * 1048576, BLOQUE = 8 * 1048576
let SIN_FIN = 60e3 // las pruebas lo acortan
const mb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const dos = (n) => String(n).padStart(2, '0')
const ajustesLeidos = M.seguirAdultos()
let activo = false, corteTotal = new AbortController()

// ── Dentro de la página ──
/** Enlaces con el sitio que ocupan: menú a la vista, contenido, menú plegado o pie. */
function leerEnlaces() {
  return [...document.querySelectorAll('a[href]')].map((a) => {
    const menu = a.closest('nav,header,[role="navigation"],[role="banner"]'), pie = a.closest('footer,[role="contentinfo"]')
    return { url: a.href, zona: pie ? 3 : !menu ? 1 : a.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && a.getClientRects().length ? 0 : 2 }
  })
}
/** Las secciones de la página y a cuál pertenece cada imagen, vídeo y fondo. */
function leerMapa() {
  const alto = (el) => el.getBoundingClientRect().height, grande = (el) => alto(el) >= 150 && el.getBoundingClientRect().width >= innerWidth * 0.4
  let bloques = [...document.querySelectorAll('section')].filter((s) => !s.parentElement.closest('section') && grande(s))
  if (bloques.length < 2) {
    let raiz = document.querySelector('main') || document.body
    // Se baja por los envoltorios que solo contienen a otro.
    for (let n = 0; n < 8; n++) { const hijos = [...raiz.children].filter(grande); if (hijos.length !== 1) break; raiz = hijos[0] }
    bloques = [...raiz.children].filter(grande)
  }
  const secciones = bloques.map((el) => ({ el, arriba: COSECHA.altura(el.getBoundingClientRect()) })).sort((a, b) => a.arriba - b.arriba).map((s) => ({ ...s, abajo: s.arriba + alto(s.el),
    nombre: (s.el.dataset.analyticsSectionEngagement || '').replace(/^name:/, '') || s.el.id || s.el.getAttribute('aria-label') || s.el.querySelector('h1,h2,h3')?.textContent || String(s.el.className).split(/\s+/)[0] || 'bloque' }))
  const abs = (u) => { try { return new URL(u, location.href).href } catch { return '' } }
  const lugares = [], copias = [] // copias: [la que eligió el navegador, la más grande que ofrece la página]
  for (const el of document.querySelectorAll('body *')) {
    const us = []
    if (el.tagName === 'IMG') {
      const u = abs(COSECHA.fuenteDe(el) || el.currentSrc)
      us.push(u)
      if (el.currentSrc && el.currentSrc !== u) copias.push([el.currentSrc, u])
    }
    else if (el.tagName === 'VIDEO') us.push(el.currentSrc || el.src, el.poster, ...[...el.querySelectorAll('source')].map((s) => s.src))
    else if (el.tagName === 'image') us.push(el.href?.baseVal)
    for (const de of [el, '::before', '::after']) for (const [, u] of (de === el ? getComputedStyle(el) : getComputedStyle(el, de)).backgroundImage.matchAll(/url\(["']?(.+?)["']?\)/g)) us.push(u)
    if (us.length) lugares.push(...us.filter(Boolean).map(abs).filter((u) => /^https?:/.test(u)).map((u) => [u, secciones.findIndex((s) => s.el.contains(el))]))
  }
  return { secciones: secciones.map(({ nombre, arriba, abajo }) => ({ nombre: nombre.trim(), arriba, abajo })), lugares, copias, recursos: performance.getEntriesByType('resource').map((r) => r.name) }
}

// ── Lo que la página pide a la red ──
/** Apunta cada archivo que carga la pestaña, con su tipo: así salen también los fotogramas y los modelos que no están en el documento. */
function grabadora(tabId) {
  let red = new Map()
  const oir = (d) => {
    if (d.statusCode >= 400 || !/^https?:/.test(d.url)) return
    const cab = (n) => d.responseHeaders?.find((h) => h.name.toLowerCase() === n)?.value || ''
    red.set(d.url, { mime: cab('content-type').split(';')[0], peso: d.statusCode === 206 ? 0 : Number(cab('content-length')) || 0, tipo: d.type })
  }
  chrome.webRequest.onCompleted.addListener(oir, { urls: ['<all_urls>'], tabId }, ['responseHeaders'])
  return { nueva() { red = new Map() }, get red() { return red }, cerrar: () => chrome.webRequest.onCompleted.removeListener(oir) }
}

/** En qué carpeta va un archivo de la red; '' si no interesa (medición, trozos de streaming, código ajeno). */
function clase(u, { mime = '', peso = 0, tipo = '' }, host) {
  const p = new URL(u), ext = p.pathname.match(/\.(\w{2,5})$/)?.[1]?.toLowerCase() || '', casa = (h) => h.split('.').slice(-2).join('.')
  if (/^(m3u8|mpd)$/.test(ext) || /mpegurl|dash\+xml/i.test(mime)) return 'streaming'
  if (/^(ts|m4s|vtt)$/.test(ext) || (peso && peso < 100)) return ''
  if (/^(usdz|glb|gltf|hdr|ktx2|drc|riv)$/.test(ext)) return 'modelos'
  if (/^(woff2?|ttf|otf|eot)$/.test(ext) || /^font\//.test(mime) || tipo === 'font') return 'fuentes'
  if (/^(video|audio)\//.test(mime) || tipo === 'media' || /^(mp4|webm|mov|m4v|mp3|m4a|wav)$/.test(ext)) return 'medios'
  if (/^image\//.test(mime) || M.formato(u)) return 'medios'
  if (ext === 'json' || /json/.test(mime)) return casa(p.hostname) === casa(host) && ext === 'json' ? 'lottie' : ''
  if (/^(css|js|mjs)$/.test(ext) || /^(stylesheet|script)$/.test(tipo)) return casa(p.hostname) === casa(host) ? 'codigo' : ''
  return ''
}

/** Las fuentes, leídas desde la propia página: muchos servidores solo se las dan a ella. */
async function leerFuentes(urls) {
  const una = async (u) => {
    const r = await fetch(u, { signal: AbortSignal.timeout(8000) }).catch(() => null)
    if (!r?.ok) return null
    const b = await r.blob()
    return b.size > 5e6 ? null : [u, b.type, await new Promise((listo) => { const l = new FileReader(); l.onload = () => listo(l.result.split(',')[1]); l.readAsDataURL(b) })]
  }
  return (await Promise.all(urls.slice(0, 60).map(una))).filter(Boolean)
}

/** El primero que responda, entero en memoria. null si no hay ninguno. */
async function traer(fuentes, host) {
  for (const u of fuentes) {
    const corte = new AbortController()
    let reloj = setTimeout(() => corte.abort(), 30000), disco
    try {
      if (M.vetada(u) || M.esRedLocal(u, host)) continue
      const r = await fetch(u, { credentials: 'include', signal: AbortSignal.any([corte.signal, corteTotal.signal]) }), mime = r.headers.get('content-type') || ''
      // Una página de error con aspecto de éxito no es la imagen.
      if (!r.ok || !r.body || M.vetada(r.url) || M.esRedLocal(r.url, host) || Number(r.headers.get('content-length')) > MAX_ARCHIVO || (/^text\/html/.test(mime) && u !== fuentes.html)) { await r.body?.cancel(); continue }
      // Un directo no dice cuánto pesa ni termina nunca.
      // Lo bajado pasa a disco cada pocos MB.
      disco = await ZIP.temporal()
      const lector = r.body.getReader(), fin = Date.now() + (Number(r.headers.get('content-length')) ? 600e3 : SIN_FIN)
      let trozos = [], suelto = 0, crc = 0, peso = 0
      for (;;) {
        const { done, value } = await lector.read()
        if (done) break
        clearTimeout(reloj); reloj = setTimeout(() => corte.abort(), 30000)
        crc = ZIP.crc32(crc, value); trozos.push(value); peso += value.length; suelto += value.length
        if (suelto >= BLOQUE) { await disco.escribir(trozos); trozos = []; suelto = 0 }
        if (peso > MAX_ARCHIVO || Date.now() > fin) throw new Error('grande')
      }
      if (!peso) throw new Error('vacío')
      await disco.escribir(trozos)
      return { url: u, mime, crc, peso, datos: await disco.cerrar() }
    } catch { await disco?.tirar() } finally { clearTimeout(reloj); corte.abort() }
  }
  return null
}

/** Página que reproduce una escena al bajar: por fotogramas o moviendo el tiempo de un vídeo. Se abre sola, sin servidor. */
function verEscena({ fotogramas, video, conScroll }) {
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Escena</title>
<style>body{margin:0;background:#000}#escena{height:${fotogramas ? Math.max(300, fotogramas.length * 4) : 500}vh}canvas,video{position:sticky;top:0;display:block;width:100vw;height:100vh;object-fit:contain}</style>
<div id="escena">${fotogramas ? '<canvas></canvas>' : `<video src="${encodeURI(video)}" muted playsinline preload="auto"${conScroll ? '' : ' autoplay loop'}></video>`}</div>
<script>
const escena = document.getElementById('escena'), avance = () => Math.min(1, Math.max(0, scrollY / (escena.offsetHeight - innerHeight)))
${fotogramas ? `const c = document.querySelector('canvas'), x = c.getContext('2d')
const fotos = ${JSON.stringify(fotogramas).replace(/</g, '\\u003c')}.map((n) => Object.assign(new Image(), { src: encodeURI(n), onload: pintar }))
function pintar() { const f = fotos[Math.round(avance() * (fotos.length - 1))]; if (!f?.naturalWidth) return; if (c.width !== f.naturalWidth) { c.width = f.naturalWidth; c.height = f.naturalHeight } x.clearRect(0, 0, c.width, c.height); x.drawImage(f, 0, 0) }`
    : !conScroll ? 'function pintar() {} // este vídeo se reproduce solo: la escena únicamente lo deja fijo' : `const v = document.querySelector('video')
function pintar() { if (v.duration) v.currentTime = avance() * v.duration }
v.onloadedmetadata = pintar`}
addEventListener('scroll', () => requestAnimationFrame(pintar), { passive: true })
</script>`
}

/** Segundos que dura un vídeo ya descargado; 0 si el navegador no lo lee. */
const duracionDe = (datos) => new Promise((listo) => {
  const v = document.createElement('video'), u = URL.createObjectURL(datos), fin = (d) => { clearTimeout(reloj); URL.revokeObjectURL(u); listo(d) }, reloj = setTimeout(() => fin(0), 5000)
  v.preload = 'metadata'; v.onloadedmetadata = () => fin(v.duration || 0); v.onerror = () => fin(0); v.src = u
})

// ── Una página ──
async function cargar(tabId, url) {
  const lista = new Promise((listo) => {
    const oir = (id, c) => { if (id === tabId && c.status === 'complete') fin() }
    const fin = () => { chrome.tabs.onUpdated.removeListener(oir); clearTimeout(reloj); listo() }
    const reloj = setTimeout(fin, 20000) // una web que nunca termina de cargar se recorre igual
    chrome.tabs.onUpdated.addListener(oir)
  })
  await chrome.tabs.update(tabId, { url })
  await lista
  await C.pausa(500)
}

/** Recorre la página abierta y reúne lo que hay que guardar, sin bajarlo todavía. */
async function recorrerPagina(tab, grabador, formato, avisar) {
  let mapa, escenas
  const captura = await C.pagina(tab, { formato, sigue: () => activo, avisar, alPreparar: async () => {
    mapa = await C.enPagina(tab.id, leerMapa)
    escenas = await C.enPagina(tab.id, C.escenas)
    return { escenas, trozos: mapa.secciones }
  } })
  // Al bajar despacio aparecen archivos que no estaban en la pasada rápida.
  const despues = await C.enPagina(tab.id, leerMapa)
  const red = new Map(grabador.red), host = new URL(captura.medidas.pagina).hostname
  const fuentes = await C.enPagina(tab.id, leerFuentes, [...red].filter(([u, d]) => clase(u, d, host) === 'fuentes' || (d.tipo === 'stylesheet' && /font/i.test(u))).map(([u]) => u))
  return { captura, escenas, fuentes, secciones: mapa.secciones, lugares: [...mapa.lugares, ...despues.lugares], copias: new Map([...mapa.copias, ...despues.copias]), recursos: despues.recursos, red, pagina: captura.medidas.pagina, titulo: captura.medidas.titulo }
}

/** Baja los archivos de una página ya recorrida y los guarda en ZIP. */
async function empaquetar(p, base, carpeta) {
  const host = new URL(p.pagina).hostname, archivos = [], fallos = [], streaming = []
  const propio = async (nombre, x) => { const datos = x instanceof Blob ? x : new Blob([x]); archivos.push({ nombre, crc: ZIP.crc32(0, new Uint8Array(await datos.arrayBuffer())), datos }) }
  const deSeccion = p.secciones.map((s, n) => `secciones/${dos(n + 1)}-${M.slug(s.nombre) || 'bloque'}`)
  const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'application/pdf': 'pdf' }
  for (const [n, f] of p.captura.fotos.entries()) await propio(`captura${p.captura.fotos.length > 1 ? `-${n + 1}` : ''}.${ext[f.type]}`, f)
  for (const r of p.captura.recortes) await propio(`${deSeccion[p.secciones.findIndex((s) => s.arriba === r.trozo.arriba)]}/captura.jpg`, r.blob)

  for (const [u, mime, b64] of p.fuentes) { const n = new URL(u).pathname.split('/').pop().replace(/[^\w.-]+/g, '_').slice(-120); await propio(`fuentes/${/css/.test(mime) && !/\.css$/.test(n) ? `${n}.css` : n}`, Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))); archivos.at(-1).url = u; p.red.delete(u) }
  const yaFuentes = new Set(p.fuentes.map(([u]) => u))

  // Cada archivo una vez, por su original: la copia pequeña y la grande de la misma imagen son la misma.
  const lista = new Map()
  const apuntar = (u, datos, seccion = -1) => {
    if (!/^https?:/.test(u) || u.length > 8192 || M.vetada(u)) return
    const que = clase(u, datos, host)
    if (que === 'streaming') { if (!streaming.includes(u)) streaming.push(u); return }
    if (!que) return
    const fuentes = que === 'medios' ? M.originales(u) : [u], antes = lista.get(fuentes[0])
    if (antes) { if (antes.seccion < 0) antes.seccion = seccion; for (const f of fuentes) if (!antes.fuentes.includes(f)) antes.fuentes.push(f) } else lista.set(fuentes[0], { que, fuentes, seccion })
  }
  for (const [u, s] of p.lugares) apuntar(u, p.red.get(u) || { mime: 'image/*' }, s)
  for (const [u, d] of p.red) if (!p.copias.has(u)) apuntar(u, d)
  for (const u of p.recursos) if (!p.red.has(u) && !p.copias.has(u) && !yaFuentes.has(u)) apuntar(u, {})
  for (const [copia, u] of p.copias) { const x = lista.get(M.originales(u)[0]); if (x && !x.fuentes.includes(copia)) x.fuentes.push(copia) } // si la grande falla, vale la que se veía

  const secuencias = M.secuencias([...p.red.keys(), ...p.recursos])
  const usadas = new Set(secuencias.flatMap((s) => s.urls.flatMap((u) => M.originales(u))))
  const cola = [...lista].filter(([u, x]) => !usadas.has(u) && !x.fuentes.every((f) => usadas.has(f))).map(([, x], n) => ({ ...x, n }))
  for (const [k, s] of secuencias.entries()) s.urls.forEach((u, n) => cola.push({ que: 'secuencia', fuentes: [u], k, n }))
  cola.push({ que: 'html', fuentes: Object.assign([p.pagina], { html: p.pagina }) })

  const nombreDe = (x, r) => {
    const nombre = M.nombreArchivo(r.url, M.tipoDe(r.url), x.n ?? 0, r.mime), crudo = new URL(r.url).pathname.split('/').pop().replace(/[^\w.-]+/g, '_').slice(-120) || 'archivo'
    if (x.que === 'html') return 'codigo/pagina.html'
    if (x.que === 'codigo') return `codigo/${/\.\w+$/.test(crudo) ? crudo : `${crudo}.${/css/.test(r.mime) ? 'css' : 'js'}`}`
    if (x.que === 'medios') {
      // «medium.mp4» o «1376x736.jpg» no dicen nada: se les antepone su carpeta.
      const generico = /^(x?small|medium|x?large|index|image|\d+x\d+[\w.-]*?)(_\dx)?(\.\w+)$/i.test(nombre), de = generico && M.slug(new URL(r.url).pathname.split('/').at(-2))
      return `${deSeccion[x.seccion] || 'otros'}/${/\.ico$/i.test(crudo) ? crudo : de ? `${de}-${nombre}` : nombre}`
    }
    return `${x.que}/${crudo}`
  }
  const cuadros = secuencias.map(() => []), sitioDe = new Map()
  let peso = 0
  const uno = async () => {
    for (let x; activo && (x = cola.shift());) {
      const r = await traer(x.fuentes, host)
      if (!r) { if (x.que !== 'secuencia') fallos.push(x.fuentes.at(-1)); continue }
      if (x.que === 'lottie' && !(r.peso < 2e7 && /"layers"\s*:/.test(await r.datos.text()))) { await ZIP.borrar([r.datos]); continue }
      peso += r.peso
      if (x.que === 'secuencia') { cuadros[x.k][x.n] = { r, nombre: `${String(x.n + 1).padStart(4, '0')}.${M.formato(r.url, r.mime) || 'jpg'}` }; continue }
      const a = { nombre: nombreDe(x, r), crc: r.crc, datos: r.datos, url: r.url }
      archivos.push(a)
      for (const f of x.fuentes) sitioDe.set(f, a)
    }
  }
  await Promise.all(Array.from({ length: PARALELAS }, uno))
  if (!activo) throw new Error('cancelada')

  // Los nombres repetidos se resuelven ya, para que las escenas apunten bien a sus vídeos.
  ZIP.unicos(archivos.map((a) => a.nombre)).forEach((n, i) => { archivos[i].nombre = n })
  for (const [k, s] of secuencias.entries()) {
    const dir = s.dir = `scrollytelling/secuencia-${dos(k + 1)}-${s.nombre}`, bien = cuadros[k].filter(Boolean)
    s.fotogramas = bien.length
    if (!bien.length) continue
    for (const c of bien) archivos.push({ nombre: `${dir}/${c.nombre}`, crc: c.r.crc, datos: c.r.datos })
    await propio(`${dir}/ver.html`, verEscena({ fotogramas: bien.map((c) => c.nombre) }))
  }
  for (const [k, e] of p.escenas.entries()) {
    const seccion = p.secciones.find((s) => e.inicio >= s.arriba - 2 && e.inicio < s.abajo)?.nombre
    const dir = e.dir = `scrollytelling/escena-${dos(k + 1)}-${M.slug(e.nombre) || M.slug(seccion) || 'escena'}`
    const tomas = p.captura.tomas.filter((t) => t.escena === k), mueve = C.movimiento(tomas), videos = []
    for (const v of mueve.videos) {
      let a = sitioDe.get(v.src)
      // El que mueve el scroll suele cargarse a mano (blob:): se reconoce por lo que dura, antes entre los que no están en ninguna sección.
      if (!a && /^blob:/.test(v.src) && v.dura) for (const x of [...archivos].sort((p, q) => q.nombre.startsWith('otros/') - p.nombre.startsWith('otros/'))) if (!a && x.url && /\.(mp4|webm|mov)$/.test(x.nombre)) { x.dura ??= await duracionDe(x.datos); if (Math.abs(x.dura - v.dura) < 0.05) a = x }
      v.archivo = a?.nombre
      if (a) videos.push({ nombre: a.nombre, conScroll: v.conScroll })
    }
    for (const t of tomas) if (t.blob) await propio(`${dir}/toma-${dos(t.n)}.jpg`, t.blob)
    if (videos.length) await propio(`${dir}/ver.html`, verEscena({ video: `../../${(videos.find((v) => v.conScroll) || videos[0]).nombre}`, conScroll: videos.some((v) => v.conScroll) }))
    await propio(`${dir}/datos.json`, JSON.stringify({ ...e, dir: undefined, nombre: undefined, videos: undefined, altoVentana: p.captura.medidas.vista, movimiento: mueve }, null, 2))
  }
  const resumen = { pagina: p.pagina, titulo: p.titulo, guardado: new Date().toISOString(), secciones: deSeccion, escenas: p.escenas.map((e) => e.dir),
    secuencias: secuencias.map((s) => ({ carpeta: s.dir, fotogramas: s.fotogramas, de: s.urls.length, origen: s.urls[0] })), archivos: archivos.filter((a) => a.url).map((a) => ({ archivo: a.nombre, origen: a.url })), streaming, fallos, sinFotografiar: p.captura.huecos }
  await propio('contenido.json', JSON.stringify(resumen, null, 2))

  // Un ZIP por página; si pesa más de 1 GB, en partes.
  const grupos = [[]]
  let suma = 0
  for (const a of archivos) { if (suma + a.datos.size > MAX_ZIP && grupos.at(-1).length) { grupos.push([]); suma = 0 } grupos.at(-1).push(a); suma += a.datos.size }
  try {
    for (const [n, g] of grupos.entries()) await guardar(ZIP.crear(g), `${carpeta}/${base}${grupos.length > 1 ? `-${n + 1}` : ''}.zip`)
  } finally { await ZIP.borrar(archivos.map((a) => a.datos)) }
  return { archivos: archivos.length, peso, escenas: p.escenas.length, secuencias: secuencias.length, fallos: fallos.length, huecos: p.captura.huecos.length, streaming: streaming.length }
}

async function guardar(blob, filename) {
  const url = URL.createObjectURL(blob)
  try {
    const id = await chrome.downloads.download({ url, filename, conflictAction: 'uniquify' })
    for (;;) {
      const [d] = await chrome.downloads.search({ id })
      if (!d || d.state === 'interrupted') throw new Error(d?.error || 'descarga cancelada')
      if (d.state === 'complete') return
      await C.pausa(150)
    }
  } finally { URL.revokeObjectURL(url) }
}

// ── El sitio ──
function fila(n, url) {
  const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('small')
  b.textContent = url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  s.textContent = 'En espera'
  li.append(Object.assign(document.createElement('span'), { textContent: n, className: 'muted' }), b, s)
  $('#paginas').append(li)
  return { texto: (t, mal) => { s.textContent = t; li.classList.toggle('mal', !!mal) } }
}

async function bajarSitio(inicio, tope, formato) {
  const { nombres } = await chrome.storage.local.get('nombres')
  const ventana = await chrome.windows.create({ url: 'about:blank', width: 1440, height: 960, focused: true })
  const tab = ventana.tabs[0], grabador = grabadora(tab.id)
  const enMarcha = [], vistas = new Set()
  let paginas = [inicio], filas = [fila(1, inicio)], bien = 0, carpeta = ''
  try {
    for (let n = 0; n < paginas.length && activo; n++) {
      $('#estado').textContent = `Página ${n + 1} de ${paginas.length}. Deja a la vista la ventana que se ha abierto.`
      try {
        filas[n].texto('Abriendo')
        grabador.nueva()
        await cargar(tab.id, paginas[n])
        const abierta = (await chrome.tabs.get(tab.id)).url
        if (M.vetada(abierta)) throw new Error(M.motivo(abierta))
        if (M.sinAdultos && await C.enPagina(tab.id, M.paginaAdulta)) throw new Error('Los sitios +18 están bloqueados en Ajustes')
        const p = await recorrerPagina(tab, grabador, formato, (k, de) => filas[n].texto(`Capturando ${k + 1} de ${de}`))
        carpeta ||= `Serapeo/${new URL(p.pagina).hostname.replace(/^www\./, '')}`
        if (!n && tope > 1) {
          paginas = M.secciones(p.pagina, await C.enPagina(tab.id, leerEnlaces), tope)
          filas.push(...paginas.slice(1).map((u, k) => fila(k + 2, u)))
        }
        // Dos direcciones pueden acabar en la misma página.
        const final = p.pagina.replace(/[?#].*$|\/$/g, '')
        if (vistas.has(final)) { filas[n].texto('Repetida: lleva a una página ya guardada'); continue }
        vistas.add(final)
        filas[n].texto('Descargando archivos')
        // Mientras bajan los archivos de una página ya se recorre la siguiente; como mucho, dos esperando.
        const tarea = empaquetar(p, `${dos(n + 1)}-${M.nombrePagina(p.pagina, p.titulo, nombres)}`, carpeta).then((r) => {
          bien++
          filas[n].texto([`${r.archivos} archivos`, mb(r.peso), r.secuencias && `${r.secuencias} ${r.secuencias > 1 ? 'secuencias' : 'secuencia'}`, r.escenas && `${r.escenas} ${r.escenas > 1 ? 'escenas' : 'escena'} de scroll`, r.streaming && `${r.streaming} vídeos en streaming: bájalos desde el panel`, r.fallos && `${r.fallos} no respondieron`, r.huecos && 'escena señalada en la captura'].filter(Boolean).join(' · '))
        }).catch((e) => filas[n].texto(`No se guardó: ${e.message}`, true)).finally(() => enMarcha.splice(enMarcha.indexOf(tarea), 1))
        enMarcha.push(tarea)
        while (enMarcha.length > 2) await Promise.race(enMarcha)
      } catch (e) {
        filas[n].texto(`No se pudo: ${e.message}`, true)
        if (!await chrome.tabs.get(tab.id).catch(() => null)) throw new Error('se cerró la ventana')
      }
    }
  } finally {
    grabador.cerrar()
    await chrome.windows.remove(ventana.id).catch(() => {})
    await Promise.all(enMarcha)
  }
  return { bien, total: paginas.length, carpeta }
}

$('#url').value = new URLSearchParams(location.search).get('url') || ''
$('#parar').onclick = () => { activo = false; corteTotal.abort(); $('#estado').textContent = 'Parando…' }
$('#form').onsubmit = async (e) => {
  e.preventDefault()
  const texto = $('#url').value.trim()
  let inicio
  try { inicio = new URL(/^https?:\/\//i.test(texto) ? texto : `https://${texto}`).href } catch { $('#estado').textContent = 'Esa dirección no es válida. Prueba con apple.com.'; return }
  await ajustesLeidos
  if (M.vetada(inicio)) { $('#estado').textContent = `${M.motivo(inicio)}.`; return }
  activo = true; corteTotal = new AbortController()
  $('#empezar').hidden = true; $('#parar').hidden = false
  $('#paginas').replaceChildren()
  const tope = Number($('#form').elements.tope.value), formato = $('#form').elements.formato.value
  for (const f of document.querySelectorAll('fieldset,#url')) f.disabled = true
  const t0 = Date.now()
  try {
    const r = await bajarSitio(inicio, tope, formato), s = Math.round((Date.now() - t0) / 1000)
    $('#estado').textContent = `${activo ? 'Listo' : 'Parado'}: ${r.bien} de ${r.total} ${r.total === 1 ? 'página' : 'páginas'} en Descargas/${r.carpeta || 'Serapeo'}, en ${Math.floor(s / 60)} min ${s % 60} s.`
  } catch (error) { $('#estado').textContent = `Se interrumpió: ${error.message}.` }
  activo = false
  $('#empezar').hidden = false; $('#parar').hidden = true
  for (const f of document.querySelectorAll('fieldset,#url')) f.disabled = false
}
