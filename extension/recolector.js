// Se inyecta en la pestaña después de medios.js, documentos.js, cifras.js y cosecha.js; su último valor es lo que recibe el panel.
(() => {
  const M = MEDIOS
  const vw = innerWidth, vh = innerHeight, cx = vw / 2, cy = vh / 2
  const LEJOS = 1e9
  const abs = (u) => { try { return new URL(u, location.href).href } catch { return '' } }
  const caja = (el) => el?.getBoundingClientRect?.() || null
  const seVe = (el) => { const r = caja(el); return !!r && r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' }

  // Lo abierto: un diálogo con medios (vista previa de Instagram, lightbox…) o el bloque del centro de la pantalla.
  function raizFoco() {
    const dialogos = [...document.querySelectorAll('[role="dialog"],[aria-modal="true"],dialog[open]')]
      .filter((d) => seVe(d) && d.querySelector('img,video'))
    const centro = document.elementFromPoint(cx, cy)
    // Solo cuenta el diálogo que tapa el centro: avisos de cookies y menús flotantes no son «lo abierto».
    const dialogo = dialogos.find((d) => d.contains(centro))
    if (dialogo) return dialogo
    for (let el = centro; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.matches('article') && el.querySelector('img,video')) return el
      // Un bloque más alto que dos pantallas es la página o la rejilla entera, no algo abierto.
      if (caja(el).height > vh * 2) return null
      if (el.querySelector('img,video')) return el
    }
    return null
  }
  const raiz = raizFoco()

  // Enlace de la publicación que contiene el elemento (para que el motor baje el vídeo entero).
  function enlaceDe(el) {
    for (let p = el, n = 0; p && p !== document.body && n < 10; p = p.parentElement, n++) {
      for (const a of p.querySelectorAll?.('a[href]') || []) { const pl = M.plataforma(a.href); if (pl) return pl.url }
    }
    return M.plataforma(location.href)?.url || ''
  }

  const items = []
  function add(u, tipo, el, extra = {}) {
    const [mejor, ...respaldos] = extra.stream ? [abs(u)] : M.originales(abs(u))
    const vista = extra.vista || (respaldos.length ? abs(u) : '')
    u = mejor
    if (!/^(https?:|data:image\/)/.test(u) && !extra.stream) return
    if (u.length > (u.startsWith('data:') ? 2e6 : 8192) || M.vetada(u) || M.esRedLocal(u, location.hostname)) return // enormes o hacia la red interna
    const r = caja(el)
    const w = r?.width || extra.ancho || 0, h = r?.height || extra.alto || 0 // lo que ocupa en pantalla manda
    if (!extra.stream && w && h && ((w < 64 && h < 64) || Math.min(w, h) < 24)) return // iconos y tiras decorativas
    // Oculto (pantalla final de YouTube, artículo tapado por un visor): sale en «Todo», nunca como abierto ni en pantalla.
    const oculto = !extra.stream && !!el && !el.checkVisibility()
    // Dentro de lo abierto, visible = dentro de su recuadro (las otras fotos del carrusel quedan recortadas fuera).
    const marco = raiz && el && raiz.contains(el) ? caja(raiz) : { top: 0, left: 0, bottom: vh, right: vw }
    const visible = !oculto && !!r && r.width > 0 && r.bottom > marco.top && r.right > marco.left && r.top < marco.bottom && r.left < marco.right
    items.push({
      foco: !oculto && !!(raiz && el && raiz.contains(el)), visible,
      dist: r ? Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) : LEJOS, area: r ? r.width * r.height : 0,
      ...extra,
      url: u, respaldos, vista, tipo, ancho: extra.ancho || Math.round(r?.width || 0), alto: extra.alto || Math.round(r?.height || 0),
    })
  }

  // Bloque del vídeo (hasta 4 niveles arriba): una foto de otra capa que pasa por encima no es su portada.
  const bloque = (v) => { let p = v; for (let n = 0; n < 4 && p.parentElement && p.parentElement !== document.body; n++) p = p.parentElement; return p }
  const videos = [...document.querySelectorAll('video')].map((v) => ({ r: caja(v), b: bloque(v) })).filter(({ r }) => r?.width && r.height)
  const portadas = new Set()
  for (const img of document.images) {
    // La portada encima de un vídeo no es lo que se quiere bajar: se baja el vídeo.
    if (videos.some(({ r, b }) => b.contains(img) && M.cubre(caja(img), r))) { portadas.add(M.original(COSECHA.fuenteDe(img))); continue }
    const u = COSECHA.fuenteDe(img)
    const w = img.naturalWidth, h = img.naturalHeight, r = caja(img)
    if ((w && h && w < 64 && h < 64) || (r.width && r.height && r.width < 64 && r.height < 64)) continue // iconos y avatares
    add(u, M.tipoDe(u, 'img'), img, { ancho: w, alto: h, vista: img.currentSrc, titulo: img.alt.replace(/\s+/g, ' ').trim().slice(0, 120) })
  }

  for (const v of document.querySelectorAll('video')) {
    const u = v.currentSrc || v.src || v.querySelector('source[src]')?.src || ''
    const poster = v.poster && /^(https?:|data:image\/)/.test(abs(v.poster)) ? abs(v.poster) : ''
    // Mudo: ya se ha visto imagen y no ha sonado nada. Antes de reproducirse no se sabe, y se ofrece el audio.
    const datos = { poster, duracion: Number.isFinite(v.duration) ? v.duration : undefined, mudo: v.currentTime > 1 && v.webkitVideoDecodedByteCount > 0 && v.webkitAudioDecodedByteCount === 0 }
    if (u && !M.esStreaming(u)) add(u, M.tipoDe(u, 'video'), v, { ancho: v.videoWidth, alto: v.videoHeight, ...datos })
    else {
      // Sin fuente y fuera de una plataforma conocida no hay nada que bajar (reproductor vacío o perezoso).
      const pagina = enlaceDe(v) || (u ? location.href : '')
      if (pagina) add(pagina, 'video', v, { stream: true, pagina, ...datos })
    }
  }

  // Reproductores incrustados (YouTube, Vimeo… dentro de cualquier web): van al motor con su enlace.
  for (const f of document.querySelectorAll('iframe[src]')) {
    const pl = M.plataforma(abs(f.src))
    if (pl) add(pl.url, 'video', f, { stream: true, pagina: pl.url })
  }

  // Fondos CSS: en todo lo abierto y en los estilos en línea del resto.
  const conFondo = new Set(document.querySelectorAll('[style*="background-image"]'))
  if (raiz) for (const el of [...raiz.querySelectorAll('*')].slice(0, 3000)) conFondo.add(el)
  for (const el of conFondo) {
    for (const [, u] of getComputedStyle(el).backgroundImage.matchAll(/url\(["']?(.+?)["']?\)/g)) add(u, M.tipoDe(u, 'img'), el)
  }

  for (const a of document.querySelectorAll('a[href]')) {
    // /wiki/File:x.jpg (MediaWiki) es la página del archivo, no el archivo.
    if (/\.(jpe?g|png|webp|avif|gif|mp4|webm|mov)([?#]|$)/i.test(a.href) && !/\/wiki\/[^/]+:/.test(a.href)) add(a.href, M.tipoDe(a.href, 'a'), a)
  }
  for (const m of document.querySelectorAll('meta[property="og:image"],meta[property="og:video"],meta[property="og:video:secure_url"],meta[name="twitter:image"]')) {
    add(m.content, M.tipoDe(m.content, m.getAttribute('property')?.includes('video') ? 'video' : 'img'), null)
  }

  const portada = M.miniaturaYouTube(location.href)
  // La portada de YouTube queda en «Todo» y «Fotos», nunca elegida por defecto en lugar del vídeo.
  if (portada) items.push({ url: portada, tipo: 'imagen', ancho: 1280, alto: 720, foco: false, visible: false, dist: LEJOS, area: 0 })

  // Lo que se fue cargando al bajar, aunque ya no esté en el documento. Si sigue en pantalla, conserva su sitio.
  const aqui = new Map(items.map((i) => [i.url, i]))
  const quitar = new Set()
  // El vídeo abierto y lo que la red cuenta de él son la misma publicación.
  const abiertos = new Map(items.filter((i) => i.stream && i.foco).map((i) => [M.publicacion(i.pagina)?.id, i]))
  // En una rejilla, la miniatura del centro se cambia por su archivo de verdad; una publicación abierta se deja como se ve.
  const rejilla = !M.publicacion(location.href) && !raiz?.closest('[role="dialog"],[aria-modal="true"],dialog')
  for (const l of COSECHA.todo()) {
    if (portadas.has(l.de)) continue
    const i = aqui.get(l.de) || (l.tipo === 'video' && l.post && abiertos.get(l.post)) || undefined
    if (i?.foco && !(rejilla && (l.des || l.stream || l.portada))) { for (const k of ['n', 'post', 'vistas', 'likes', 'comentarios', 'compartidos', 'guardados', 'fecha', 'duracion', 'autor', 'publicacion', 'y']) i[k] ??= l[k]; continue }
    for (const u of l.des || [l.de]) if (aqui.has(u)) quitar.add(aqui.get(u))
    if (i) quitar.add(i)
    items.push({ ...l, foco: !!i?.foco && !l.portada, visible: !!i?.visible, dist: i?.dist ?? LEJOS, area: i?.area ?? 0 })
  }

  let enlace = M.plataforma(location.href)
  if (!enlace && raiz) for (const a of raiz.querySelectorAll('a[href]')) { enlace = M.plataforma(a.href); if (enlace) break }

  // Carrusel abierto: entran todas sus partes, no solo las que el documento tiene cargadas.
  const carrusel = COSECHA.carrusel(M.publicacion(location.href) ? location.href : raiz?.tagName === 'ARTICLE' ? enlace?.url : '')
  if (carrusel.length) {
    // La misma foto en otro tamaño cambia de consulta y de carpeta, no de nombre de archivo.
    const archivo = (u) => { try { return new URL(u).pathname.split('/').pop() } catch { return u } }
    const suyos = new Set(carrusel.flatMap((m) => [m.url, m.poster]).filter(Boolean).map(archivo))
    const id = carrusel[0].post
    for (const i of items) if (i.post === id || suyos.has(archivo(i.url)) || (i.stream && M.publicacion(i.pagina)?.id === id)) quitar.add(i)
    items.push(...carrusel.map((m, k) => ({ ...m, foco: true, visible: true, dist: k, area: 0 })))
  }

  // Documentos enlazados. Lo que solo se puede armar desde su propia página (Scribd, SlideShare) se ofrece al abrirlo.
  const docs = new Map()
  /** Cómo llama la página a un documento: el titular o el texto de su enlace, si dice algo más que «Descargar PDF». */
  const rotulo = (a) => {
    const t = (a.querySelector('h1, h2, h3, h4') || a).textContent.replace(/\s+/g, ' ').trim()
    return t.length > 11 && t.length < 161 && /\s/.test(t) && !/https?:|›|^\[?(pdf|descargar?|download|ver|view|abrir|open|leer|read)\b/i.test(t) ? t : ''
  }
  function documento(d, el, nombre = '') {
    if (!d || d.modo) return
    const suyo = el?.tagName === 'A' ? rotulo(el) : ''
    if (docs.has(d.clave)) { const x = docs.get(d.clave); if (x && suyo) x.rotulo ||= suyo; return }
    const [ext, [u, ...respaldos]] = d.formatos[0]
    if (!u || M.vetada(u) || M.esRedLocal(u, location.hostname)) return
    const r = caja(el), visible = !!r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && el.checkVisibility()
    docs.set(d.clave, { tipo: 'documento', url: u, respaldos, ext, sitio: d.sitio, nombre: d.nombre || nombre.replace(/\s+/g, ' ').trim().slice(0, 120), rotulo: suyo, de: el?.href, foco: false, visible, dist: r ? Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) : LEJOS, area: 0, ancho: 0, alto: 0 })
  }
  const abierto = DOCUMENTOS.abierto()
  if (abierto) docs.set(abierto.clave, null) // ya tiene su propia tarjeta
  if (abierto?.modo) for (const i of items) i.foco = false // lo del centro son trozos de sus páginas, no fotos que elegir
  for (const a of document.querySelectorAll('a[href]')) documento(DOCUMENTOS.deEnlace(a.href), a, a.download || a.textContent)
  if (location.hostname === 'drive.google.com' && /\/(folders|my-drive|shared-with-me|recent|starred|search)/.test(location.pathname)) {
    // En la lista, el nombre y la clase van en el globo de cada fila («informe.docx Documentos de Google»); en la cuadrícula, en su etiqueta.
    for (const f of document.querySelectorAll('[data-id]:is([data-tooltip], [aria-label]):not([data-target=folder])')) {
      const id = f.dataset.id, nombre = f.innerText.split('\n')[0].trim(), clase = (f.dataset.tooltip || f.getAttribute('aria-label')).replace(nombre, '')
      if (!/^[\w-]{20,}$/.test(id) || !nombre || /carpeta|folder|dossier|ordner|pasta|cartella/i.test(clase)) continue
      const cuenta = location.pathname.match(/\/u\/(\d+)\//)?.[1], google = /google/i.test(clase) && (/document/i.test(clase) || /\bdocs\b/i.test(clase) ? 'document' : /hojas|sheets|planilh|tableur|tabellen/i.test(clase) ? 'spreadsheets' : /presenta|slides|präsenta|présenta|apresenta/i.test(clase) ? 'presentation' : /dibujo|drawing/i.test(clase) ? 'drawings' : '')
      const propio = google && DOCUMENTOS.deEnlace(`https://docs.google.com/${google}/${cuenta ? `u/${cuenta}/` : ''}d/${id}/edit`)
      documento({ clave: id, sitio: propio?.sitio || 'Google Drive', nombre: propio ? nombre.replace(DOCUMENTOS.ARCHIVO, '') : nombre, formatos: propio?.formatos || [[DOCUMENTOS.extension(nombre), DOCUMENTOS.deDrive(id, { cuenta })]] }, f)
    }
  }
  items.push(...[...docs.values()].filter(Boolean))

  const lista = M.destacar(M.ordenar(items.filter((i) => !quitar.has(i))))
  return { documento: abierto, adulta: M.paginaAdulta(), recorriendo: COSECHA.recorriendo, cuantas: COSECHA.cuantas, lugar: COSECHA.lugar, bajado: COSECHA.bajado, titulo: document.title, pagina: location.href, host: location.hostname, enlace, hayFoco: !!raiz, raiz: raiz ? `${raiz.tagName.toLowerCase()}#${raiz.id}.${String(raiz.className).slice(0, 60)}` : '', items: lista.slice(0, 5000) }
})()
