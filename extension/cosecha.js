// Vive en cada página y recuerda las imágenes y vídeos que se van cargando al bajar, aunque la web los quite del
// documento al salir de la pantalla. No sale nada de la pestaña: el panel lo lee cuando se abre y se borra al cerrarla.
var COSECHA = globalThis.COSECHA || (() => {
  const M = MEDIOS, TOPE = 5000
  const paginas = new Map() // dirección de la página → Map(url → ficha). Abrir una foto no borra lo cargado en la rejilla.
  const cifras = new Map()  // publicación → cifras que mandó la red
  const recorrido = new Map() // página → hasta dónde se bajó: pedir más sigue desde ahí
  let orden = 0, recorriendo = false, enCurso = null

  /** La misma lista aunque el scroll infinito vaya cambiando ?page=. */
  const clavePagina = () => { const u = new URL(location.href); if (M.esFeed(u)) return `/${/^\/(reels?|shorts)/.exec(u.pathname)?.[1] || ''}/`; for (const k of ['page', 'p', 'offset', 'cursor', 'start', 'after']) u.searchParams.delete(k); return u.pathname + u.search }
  function lote() {
    const k = clavePagina()
    if (!paginas.has(k)) { paginas.set(k, new Map()); if (paginas.size > 20) paginas.delete(paginas.keys().next().value) }
    return paginas.get(k)
  }
  const abs = (u) => { try { return new URL(u, location.href).href } catch { return '' } }

  /** Lo que se desplaza en esta página: el documento o la caja en la que la web mete su contenido, no un bloque de código o una tabla. */
  function cajaPrincipal() {
    for (let p = document.elementFromPoint(innerWidth / 2, innerHeight / 2); p && p !== document.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 200 && p.clientHeight >= innerHeight / 2 && (p.clientWidth >= innerWidth / 2 || M.esFeed(location.href)) && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p
    return document.scrollingElement || document.documentElement
  }
  let caja = null, cajaEn = 0 // se busca una vez por segundo como mucho: cada imagen que carga la pide
  /** A qué altura de la página está algo, para volver aunque la web lo quite del documento. */
  function altura(r) {
    if (!caja?.isConnected || Date.now() - cajaEn > 1000) { caja = cajaPrincipal(); cajaEn = Date.now() }
    return caja.scrollTop + r.top - (caja === (document.scrollingElement || document.documentElement) ? 0 : caja.getBoundingClientRect().top)
  }

  /** La mejor fuente que ofrece una imagen: srcset, <picture> o la que se ve. */
  function fuenteDe(img) {
    const sets = [img.srcset, ...[...(img.closest('picture')?.querySelectorAll('source') || [])].filter((s) => !s.media || matchMedia(s.media).matches).map((s) => s.srcset)]
    return abs(M.mejorSrcset(sets.filter(Boolean).join(', ')) || img.currentSrc || img.src)
  }

  const PALABRA = {
    likes: /(^|[\s_-])(likes?|appreciations?|hearts?|favou?rites?|upvotes?|score)([\s_-]|$|count)/i,
    vistas: /(^|[\s_-])(views?|plays?)([\s_-]|$|count)/i,
    comentarios: /(^|[\s_-])(comments?|repl(y|ies))([\s_-]|$|count)/i,
    guardados: /(^|[\s_-])(saves?|bookmarks?|collects?)([\s_-]|$|count)/i,
    compartidos: /(^|[\s_-])(shares?|reposts?)([\s_-]|$|count)/i,
  }
  const SOLO_CIFRA = /^\d[\d.,\s]*(k|m|mil|b)?$/i

  /** Lo que cuenta la tarjeta donde está el medio: a qué publicación lleva, sus cifras y su fecha. */
  function ficha(el) {
    const reddit = el.closest('shreddit-post')
    if (reddit) {
      const d = (k) => reddit.getAttribute(k) || ''
      return sinCeros({ post: M.publicacion(abs(d('permalink'))), likes: Number(d('score')), comentarios: Number(d('comment-count')), fecha: Date.parse(d('created-timestamp')) })
    }
    // La tarjeta es el mayor bloque que no llega a otra publicación ni a una imagen grande que no sea de la suya.
    const suyo = el.closest('a[href]'), propia = M.publicacion(suyo?.href)
    // Una vecina que aún no ha cargado también cuenta: si no, la tarjeta sería la rejilla entera.
    const vecina = (x) => (x.offsetWidth ? x.offsetWidth >= 100 : (x.naturalWidth || x.videoWidth || 0) >= 160 || (x.complete === false && x.closest('a[href]') !== suyo))
    const lleva = (x) => M.publicacion(x.closest('a[href]')?.href)?.id
    let post = propia, tarjeta = el
    for (let p = el.parentElement, n = 0; p && p !== document.body && n < 12; p = p.parentElement, n++) {
      const ids = new Map()
      for (const a of p.querySelectorAll('a[href]')) { const x = M.publicacion(a.href); if (x) ids.set(x.id, x); if (ids.size > 1) break }
      if (ids.size > 1) break
      const [id] = ids.keys()
      if ([...p.querySelectorAll('img,video')].some((x) => x !== el && vecina(x) && (!id || lleva(x) !== id))) break
      if (ids.size) post = [...ids.values()][0]
      tarjeta = p
    }
    const r = {}, textos = []
    const w = document.createTreeWalker(tarjeta, NodeFilter.SHOW_TEXT)
    for (let t, n = 0; (t = w.nextNode()) && n < 300; n++) if (t.data.trim() && !/^(SCRIPT|STYLE)$/.test(t.parentNode.nodeName)) textos.push(t.data.trim())
    let n = 0
    for (const x of tarjeta.querySelectorAll('[class],[aria-label],[title],[data-testid],[data-e2e]')) {
      if (++n > 150) break
      const rotulo = [x.getAttribute('aria-label'), x.getAttribute('title')].filter(Boolean)
      textos.push(...rotulo)
      const cifra = x.textContent.length < 14 && x.textContent.trim()
      if (!cifra || !SOLO_CIFRA.test(cifra)) continue
      const marca = [x.getAttribute('class'), ...rotulo, x.dataset.testid, x.dataset.e2e].filter(Boolean).join(' ')
      for (const [k, re] of Object.entries(PALABRA)) if (!r[k] && re.test(marca)) r[k] = M.numero(cifra)
    }
    const leido = M.leerMetricas(textos.join('\n').slice(0, 8000))
    r.duracion = textos.map(M.segundos).find(Boolean)
    // En las rejillas de reels la única cifra suelta de la tarjeta son sus vistas (Facebook no le pone rótulo).
    const sueltas = [...new Set(textos.filter((t) => SOLO_CIFRA.test(t)))]
    if (!r.vistas && !leido.vistas && post?.video && sueltas.length === 1 && /\/reels(_tab)?\/?$/.test(location.pathname)) r.vistas = M.numero(sueltas[0])
    const fecha = Date.parse(tarjeta.querySelector('time[datetime]')?.dateTime || '')
    // Cómo se llama: el enlace de texto a esa misma publicación o, si no, lo que describe la imagen.
    const nombra = post && [...tarjeta.querySelectorAll('a[href]')].find((a) => /\p{L}{2}/u.test(a.textContent) && !a.querySelector('img,video') && M.publicacion(a.href)?.id === post.id)
    r.titulo = (nombra?.textContent || el.alt || '').replace(/\s+/g, ' ').trim().slice(0, 120)
    return sinCeros({ post, ...leido, ...r, fecha: fecha || leido.fecha })
  }
  const sinCeros = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v))

  function anotar(el) {
    const esImg = el.tagName === 'IMG'
    if (!esImg && el.tagName !== 'VIDEO') return
    const ancho = esImg ? el.naturalWidth : el.videoWidth, alto = esImg ? el.naturalHeight : el.videoHeight
    if (Math.max(ancho, alto) < 100 || Math.min(ancho, alto) < 48) return // iconos, avatares y tiras
    const r = el.getBoundingClientRect()
    if (r.width && r.height && (Math.max(r.width, r.height) < 64 || Math.min(r.width, r.height) < 24)) return
    const origen = esImg ? fuenteDe(el) : el.currentSrc || el.src
    if (!/^https?:/.test(origen) || origen.length > 8192 || M.vetada(origen) || M.esRedLocal(origen, location.hostname) || (!esImg && M.esStreaming(origen))) return
    const [url, ...respaldos] = M.originales(origen), l = lote(), antes = l.get(url)
    if (antes && r.width) antes.y = altura(r)
    if (antes ? antes.post && antes.leido : l.size >= TOPE) return
    const datos = ficha(el)
    if (!esImg && isFinite(el.duration)) datos.duracion = el.duration
    l.set(url, { n: antes?.n ?? ++orden, ...antes, url, respaldos, vista: esImg ? el.currentSrc || origen : '', tipo: M.tipoDe(url, esImg ? 'img' : 'video'), ancho, alto,
      poster: esImg ? '' : abs(el.poster || '') , ...datos, lleva: abs(el.closest('a[href]')?.getAttribute('href') ?? 'x:'), y: r.width ? altura(r) : antes?.y, leido: !!(datos.vistas || datos.likes || datos.fecha) })
  }
  /** Portada puesta como fondo CSS en el enlace a su publicación: así pinta Instagram la pestaña de reels. */
  function anotarFondo(el) {
    const post = M.publicacion(el.closest('a[href]')?.href), r = el.getBoundingClientRect()
    if (!post || Math.min(r.width, r.height) < 64) return
    const origen = abs(getComputedStyle(el).backgroundImage.match(/url\(["']?(.+?)["']?\)/)?.[1] || ''), l = lote()
    if (!/^https?:/.test(origen) || M.vetada(origen) || M.esRedLocal(origen, location.hostname)) return
    const [url, ...respaldos] = M.originales(origen), antes = l.get(url)
    if (antes) { antes.y = altura(r); return }
    if (l.size < TOPE) l.set(url, { n: ++orden, url, respaldos, vista: origen, tipo: 'imagen', ancho: Math.round(r.width), alto: Math.round(r.height), poster: '', ...ficha(el), post, y: altura(r), leido: true })
  }
  /** En un feed, lo que suena es la publicación de la barra de direcciones: su duración la da el reproductor. */
  function anotarAbierto() {
    const post = M.esFeed(location.href) && M.publicacion(location.href)
    if (!post) return
    const v = [...document.querySelectorAll('video')].find((v) => { const r = v.getBoundingClientRect(); return r.height && r.top <= innerHeight / 2 && r.bottom >= innerHeight / 2 })
    guardarCifras({ id: post.id, video: true, ...sinCeros({ duracion: !cifras.get(post.id)?.duracion && isFinite(v?.duration) ? v.duration : 0 }) })
  }
  const seguro = (el, f = anotar) => { try { f(el) } catch {} }
  const barrerFondos = () => { for (const el of document.querySelectorAll('a[href] [style*="background-image"]')) seguro(el, anotarFondo); seguro(null, anotarAbierto) }
  const barrer = () => { for (const el of document.querySelectorAll('img,video')) seguro(el); barrerFondos() }

  function guardarCifras(p) {
    const antes = cifras.get(p.id)
    cifras.set(p.id, { ...antes, ...p, n: antes?.n ?? ++orden, en: antes?.en ?? (M.esFeed(location.href) ? clavePagina() : '') })
    if (cifras.size > TOPE) cifras.delete(cifras.keys().next().value)
  }

  function recibir(texto) {
    for (const p of CIFRAS.extraer(texto, location.hostname)) guardarCifras(p)
  }
  const leidos = new WeakSet()
  function incrustados() {
    for (const s of document.querySelectorAll('script[type="application/json"]')) if (!leidos.has(s)) { leidos.add(s); recibir(s.textContent) }
  }

  /** Lo que un feed ya mandó y no tiene enlace ni miniatura en el documento, con la forma de lo demás. */
  function sueltas() {
    if (!M.esFeed(location.href)) return []
    const clave = clavePagina(), ya = new Set([...lote().values()].map((i) => i.post?.id))
    return [...cifras.values()].filter((c) => c.en === clave && c.video && !ya.has(c.id)).map((c) => {
      const url = M.direccion(c.id, c.autor)
      return { n: c.n, url, respaldos: [], vista: c.portada || '', tipo: 'imagen', ancho: 0, alto: 0, suelta: true, post: { id: c.id, url, video: true } }
    }).filter((i) => i.url)
  }
  const fechaDe = (i) => cifras.get(i.post?.id)?.fecha || i.fecha || M.fechaDeId(i.post?.id)
  /** Publicaciones cargadas; donde no las hay, archivos. */
  function cuantas() {
    const l = [...lote().values()], posts = new Set(l.map((i) => i.post?.id).filter(Boolean)).size + sueltas().length
    return posts || l.length
  }

  const autor = (post, c) => c?.autor || M.autorDe(post.url) || M.autorDe(location.href)
  /** Lo que se sabe de una publicación, para guardarlo con ella desde los iconos. */
  function datosDe(u) {
    incrustados()
    const post = M.publicacion(u), c = post && cifras.get(post.id)
    return post ? { ...sinCeros([...lote().values()].find((i) => i.post?.id === post.id) || {}), ...c, autor: autor(post, c) } : null
  }

  /** Los archivos de una publicación, tal como los mandó la red. */
  function partes(base, medios, vista, des) {
    const nombre = base.post.toLowerCase().replace(/[^\w-]+/g, '-')
    return medios.map((m, k) => {
      const ext = M.formato(m.url) || (m.tipo === 'imagen' ? 'jpg' : 'mp4')
      return { ...base, ...m, duracion: m.tipo === 'imagen' ? undefined : m.duracion || (medios.length === 1 ? base.duracion : undefined), parte: medios.length > 1 ? k + 1 : undefined, des, respaldos: [], vista: m.tipo === 'imagen' ? (k ? m.url : vista || m.url) : '', poster: m.poster || vista, nombre: `${nombre}${medios.length > 1 ? `-${k + 1}` : ''}.${ext}` }
    })
  }
  /** El carrusel entero de la publicación de Instagram abierta: el documento solo tiene las diapositivas cercanas. */
  function carrusel(u) {
    const post = M.publicacion(u), c = post && cifras.get(post.id)
    const medios = c?.medios?.filter((m) => !M.vetada(m.url) && !M.esRedLocal(m.url, location.hostname))
    if (!post?.id.startsWith('Instagram:') || !(medios?.length > 1)) return []
    const { medios: _, video, portada, id, n, en, ...datos } = c
    return partes({ ...datos, duracion: undefined, post: post.id, publicacion: post.url, autor: autor(post, c) }, medios, '')
  }

  /** Todo lo cargado hasta ahora en esta página, con cada publicación convertida en sus archivos de verdad. */
  function todo() {
    barrer(); incrustados()
    const salida = [], hechos = new Set(), urls = new Map() // publicación → miniaturas que la representan en la página
    for (const i of lote().values()) if (i.post) urls.set(i.post.id, [...(urls.get(i.post.id) || []), i.url])
    for (const i of [...lote().values(), ...sueltas()]) {
      const c = i.post && cifras.get(i.post.id)
      const base = { ...i, ...sinCeros({ vistas: c?.vistas, likes: c?.likes, comentarios: c?.comentarios, compartidos: c?.compartidos, guardados: c?.guardados, fecha: fechaDe(i), duracion: c?.duracion, autor: i.post && autor(i.post, c) }), post: i.post?.id, publicacion: i.post?.url, leido: undefined, de: i.url }
      const medios = c?.medios?.filter((m) => !M.vetada(m.url) && !M.esRedLocal(m.url, location.hostname))
      if (medios?.length) {
        if (hechos.has(i.post.id)) continue
        hechos.add(i.post.id)
        salida.push(...partes(base, medios, i.vista, urls.get(i.post.id)))
      } else if ((i.post?.video || c?.video) && i.tipo === 'imagen') {
        // La miniatura de un vídeo: se ofrece el vídeo, y la portada queda como imagen para quien filtre imágenes.
        if (!hechos.has(i.post.id)) salida.push({ ...base, url: i.post.url, respaldos: [], tipo: 'video', stream: true, pagina: i.post.url, poster: i.vista, ancho: 0, alto: 0 })
        hechos.add(i.post.id)
        if (!i.suelta) salida.push({ ...base, portada: true, duracion: undefined })
      } else salida.push(base)
    }
    return salida
  }

  /** Baja sola para que la web cargue más, y vuelve a donde estaba. Para al llegar a `hasta` publicaciones, al pasar
   *  de la fecha `desde` o al final. No espera un tiempo fijo: sigue en cuanto se ve lo del tramo. */
  async function bajarDelTodo({ hasta = Infinity, desde = 0 } = {}) {
    recorriendo = true
    const caja = cajaPrincipal(), clave = clavePagina(), feed = M.esFeed(location.href)
    const inicio = caja.scrollTop, fin = Date.now() + 10 * 60e3
    const pausa = (ms) => new Promise((r) => setTimeout(r, ms))
    const sigue = () => recorriendo && clavePagina() === clave && Date.now() < fin && lote().size < TOPE
    const medida = () => `${Math.round(caja.scrollTop)} ${caja.scrollHeight} ${lote().size} ${feed ? location.href : ''}`
    const cargando = () => [...document.images].some((i) => { if (i.complete) return false; const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight })
    // Doce seguidas fuera de plazo: una publicación fijada arriba puede ser vieja sin que lo sea el resto.
    const pasada = () => { const f = [...lote().values()].filter((i) => i.post).sort((a, b) => a.n - b.n).slice(-12).map(fechaDe); return f.length === 12 && f.every((x) => x && x < desde) }
    if (recorrido.get(clave) > inicio) caja.scrollTo({ top: recorrido.get(clave), behavior: 'instant' })
    barrer()
    while (sigue() && cuantas() < hasta && !(desde && pasada())) {
      const antes = medida()
      caja.scrollBy({ top: caja.clientHeight * (feed ? 1 : 0.8), behavior: 'instant' })
      await pausa(feed ? 350 : 150) // lo que tarda la web en poner el tramo nuevo
      for (let t = Date.now(); sigue() && cargando() && Date.now() - t < 800;) await pausa(50)
      // Abajo del todo no cambia nada hasta que la red manda más.
      for (let t = Date.now(); sigue() && medida() === antes && Date.now() - t < 3500;) { await pausa(80); barrer() }
      barrer()
      if (medida() === antes) break
    }
    recorriendo = false
    if (clavePagina() !== clave) return // se abrió otra página: no se toca
    recorrido.set(clave, caja.scrollTop)
    caja.scrollTo({ top: inicio, behavior: 'instant' })
  }
  const recorrer = (o) => (enCurso ||= bajarDelTodo(o).finally(() => { recorriendo = false; enCurso = null }))
  /** Para el recorrido y espera a que suelte la página: si no, la devolvería a donde estaba. */
  const soltar = () => { recorriendo = false; return enCurso }

  /** El elemento que enseña un medio del panel, por su dirección o, si no, por el enlace a su publicación. */
  function buscar(urls, post) {
    let enlace
    for (const el of document.querySelectorAll('img,video,iframe[src],a[href],[style*="background-image"]')) {
      if (!el.getClientRects().length) continue
      const u = el.tagName === 'IMG' ? fuenteDe(el) : el.currentSrc || el.src || el.href || getComputedStyle(el).backgroundImage.match(/url\(["']?(.+?)["']?\)/)?.[1]
      const suyas = [u && abs(u), u && M.original(abs(u)), el.poster && abs(el.poster), el.tagName === 'IFRAME' && M.plataforma(u)?.url]
      if (suyas.some((x) => x && urls.has(x))) return el
      if (post && el.tagName === 'A' && M.publicacion(el.href)?.id === post && (!enlace || (!enlace.querySelector('img,video') && el.querySelector('img,video')))) enlace = el
    }
    // El vídeo de la publicación abierta suena sin dirección propia ni enlace a sí mismo.
    return enlace || (post && M.publicacion(location.href)?.id === post ? [...document.querySelectorAll('video')].find((v) => v.getClientRects().length) : null)
  }

  /** Lleva la página hasta un medio del panel y lo señala. Devuelve si estaba. */
  async function ir({ urls, post, y }) {
    await soltar()
    const suyas = new Set(urls)
    let el = buscar(suyas, post)
    if (!el && y != null) {
      // La web lo quitó del documento al alejarse: se baja a donde estaba y se espera a que lo ponga otra vez.
      const c = cajaPrincipal()
      c.scrollTo({ top: Math.max(0, y - c.clientHeight / 3), behavior: 'instant' })
      for (let n = 0; n < 20 && !el; n++) { await new Promise((r) => setTimeout(r, 150)); el = buscar(suyas, post) }
    }
    if (!el) return false
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    el.animate([{ outline: '4px solid #1735e6', outlineOffset: '-4px' }, { outline: '4px solid #1735e6', outlineOffset: '-4px', offset: 0.7 }, { outline: '4px solid transparent', outlineOffset: '-4px' }], 1800)
    return true
  }
  async function inicio() {
    await soltar()
    for (const c of [cajaPrincipal(), document.scrollingElement]) c?.scrollTo({ top: 0, behavior: 'instant' })
  }

  document.addEventListener('serapeo-datos', (e) => recibir(e.detail))
  // Cada imagen avisa al cargar: no hace falta vigilar el scroll ni el documento entero.
  // Los fondos CSS y los feeds no avisan: en las redes se repasan mientras se baja.
  let repaso = 0
  addEventListener('scroll', () => { if (!repaso && (M.esPerfil(location.href) || M.esFeed(location.href))) repaso = setTimeout(() => { repaso = 0; barrerFondos() }, 400) }, { capture: true, passive: true })
  for (const ev of ['load', 'loadeddata']) document.addEventListener(ev, (e) => { if (e.target?.tagName) seguro(e.target) }, true)
  return { fuenteDe, altura, caja: cajaPrincipal, ficha, cifras, datosDe, todo, carrusel, recorrer, parar: soltar, ir, inicio, get lugar() { return location.host + clavePagina() }, get cuantas() { return cuantas() }, get bajado() { return cajaPrincipal().scrollTop }, get recorriendo() { return recorriendo } }
})()
