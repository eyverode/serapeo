// Fotografía una página entera: la baja por tramos, captura cada uno y los une. Lo usan el panel y sitio.html.
var CAPTURA = (() => {
  const RITMO = 520 // Chrome admite dos capturas por segundo
  const ALTO_MAX = 30000 // más alta, sale en varias piezas: un lienzo mayor no cabe en la memoria de muchos equipos
  const pausa = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms))) // un negativo enorme se recorta a 32 bits y podría esperar días
  const enPagina = async (tabId, func, ...args) => (await chrome.scripting.executeScript({ target: { tabId }, func, args }))[0]?.result

  // ── Dentro de la página ──
  async function preparar() {
    await COSECHA.parar() // «Cargar más» en marcha movería la página durante la captura
    const caja = COSECHA.caja(), doc = caja === (document.scrollingElement || document.documentElement)
    const estilo = document.createElement('style')
    estilo.textContent = '*{scroll-behavior:auto!important;scroll-snap-type:none!important;scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}'
    document.documentElement.append(estilo)
    for (const el of document.querySelectorAll('[data-serapeo-controles]')) el.hidden = true // los botones propios no salen en la foto
    performance.setResourceTimingBufferSize?.(10000)
    globalThis.__serapeo = { caja, doc, estilo, inicio: caja.scrollTop, tocados: new Map(), escenas: [] }
    const r = doc ? { left: 0, top: 0 } : caja.getBoundingClientRect()
    return { alto: caja.scrollHeight, vista: caja.clientHeight, ancho: innerWidth, ventana: innerHeight, x: r.left, y: r.top, cajaAncho: caja.clientWidth, doc, dpr: devicePixelRatio, pagina: location.href, titulo: document.title }
  }
  /** Las escenas ancladas al bajar: un bloque que se queda quieto mientras su contenedor, más alto, pasa por detrás. */
  function escenas() {
    const k = globalThis.__serapeo, vh = innerHeight, hechos = []
    for (const el of document.querySelectorAll('body *')) {
      const e = getComputedStyle(el), spacer = el.parentElement?.classList.contains('pin-spacer') // GSAP ScrollTrigger
      if (e.position !== 'sticky' && !spacer) continue
      const r = el.getBoundingClientRect(), padre = el.parentElement.getBoundingClientRect()
      if (r.height < vh * 0.5 || r.width < innerWidth * 0.4 || padre.height - r.height < vh * 0.5 || hechos.some((h) => h.el.contains(el))) continue
      const inicio = COSECHA.altura(padre), nombre = el.id || el.querySelector('h1,h2,h3')?.textContent.trim() || ''
      hechos.push({ el, datos: { nombre, tipo: spacer ? 'gsap-pin' : 'sticky', inicio: Math.round(inicio), fin: Math.round(inicio + padre.height - r.height), altoVisible: Math.round(r.height), clases: String(el.className).slice(0, 200),
        lienzos: el.querySelectorAll('canvas').length, videos: [...el.querySelectorAll('video')].map((v) => v.currentSrc || v.src).filter((u) => /^https?:/.test(u)) } })
    }
    k.escenas = hechos.map((h) => h.el)
    return hechos.map((h) => h.datos)
  }
  /** Va a una altura, quita lo que se repetiría en cada tramo y espera a que se vea lo de este. Devuelve dónde quedó. */
  async function situar(y) {
    const { caja, tocados, escenas } = globalThis.__serapeo
    caja.scrollTo({ top: y, behavior: 'instant' })
    const poner = (el, props) => {
      if (!tocados.has(el)) tocados.set(el, el.getAttribute('style'))
      for (const [p, v] of props) el.style.setProperty(p, v, 'important')
    }
    for (const el of document.querySelectorAll('body *')) {
      if (tocados.has(el) || escenas.includes(el) || el.contains(caja)) continue
      const pos = getComputedStyle(el).position
      if (pos !== 'fixed' && pos !== 'sticky') continue
      const r = el.getBoundingClientRect()
      if (r.height > innerHeight * 0.5) continue // un fondo o un escenario, no una barra
      if (pos === 'sticky') poner(el, [['position', 'relative'], ['top', 'auto'], ['bottom', 'auto']])
      else if (y > 0 || r.top > innerHeight / 2) poner(el, [['opacity', '0']]) // la cabecera sale una vez, arriba
    }
    const enVista = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.bottom > 0 && r.top < innerHeight }
    const falta = () => [...document.images].some((i) => !i.complete && enVista(i)) || [...document.querySelectorAll('video')].some((v) => v.readyState < 2 && v.networkState === 2 && enVista(v))
    // Un vídeo corto que se reproduce una vez es la entrada de lo que enseña: a medias saldría una silueta.
    const entrando = () => [...document.querySelectorAll('video')].some((v) => !v.loop && !v.paused && v.duration <= 6 && enVista(v))
    await new Promise((r) => setTimeout(r, 220))
    for (let t = Date.now(); falta() && Date.now() - t < 1500;) await new Promise((r) => setTimeout(r, 60))
    for (let t = Date.now(); entrando() && Date.now() - t < 6500;) await new Promise((r) => setTimeout(r, 60))
    return caja.scrollTop
  }
  /** Cómo está cada elemento de esas escenas en esta altura: comparando las paradas sale su movimiento. */
  function medir(ns) {
    return ns.map((n) => {
      const el = globalThis.__serapeo.escenas[n]
      // shortcut: los primeros 400 elementos; una escena con más pierde los del final.
      const elementos = [el, ...el.querySelectorAll('*')].slice(0, 400).map((e) => {
        const s = getComputedStyle(e), clases = [...e.classList].slice(0, 2).map((c) => `.${c}`).join('')
        return { ruta: e.id ? `#${e.id}` : `${e.tagName.toLowerCase()}${clases}`, transform: s.transform, opacity: s.opacity, clipPath: s.clipPath, filter: s.filter }
      })
      return { elementos, videos: [...el.querySelectorAll('video')].map((v) => ({ src: v.currentSrc || v.src, tiempo: +v.currentTime.toFixed(2), parado: v.paused, dura: v.duration || 0 })) }
    })
  }
  /** Una pasada rápida para que se cargue todo lo perezoso y corran las animaciones de entrada. */
  async function repasar(tope) {
    const { caja } = globalThis.__serapeo
    for (let y = 0; y < Math.min(caja.scrollHeight, tope); y += caja.clientHeight * 0.8) { caja.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 90)) }
    caja.scrollTo({ top: 0, behavior: 'instant' })
    await new Promise((r) => setTimeout(r, 200))
    return caja.scrollHeight
  }
  /** Oculta (o devuelve) los vídeos y lienzos a la vista: a veces son lo que impide a Chrome leer la imagen. */
  async function apagar(si) {
    const k = globalThis.__serapeo
    if (si) k.apagados = [...document.querySelectorAll('video,canvas,model-viewer,iframe')].filter((el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight }).map((el) => [el, el.getAttribute('style')])
    for (const [el, s] of k.apagados || []) if (si) el.style.setProperty('visibility', 'hidden', 'important'); else { el.setAttribute('style', s ?? ''); if (s == null) el.removeAttribute('style') }
    if (si) await new Promise((r) => setTimeout(r, 200)); else k.apagados = null
  }
  function restaurar() {
    const k = globalThis.__serapeo
    if (!k) return
    // Los apagados van antes: si algo está en los dos, lo que vale es cómo estaba antes de tocarlo.
    for (const [el, s] of [...(k.apagados || []), ...k.tocados]) { el.setAttribute('style', s ?? ''); if (s == null) el.removeAttribute('style') } // Chromium no quita uno que solo se tocó por script
    k.caja.scrollTo({ top: k.inicio, behavior: 'instant' })
    k.estilo.remove()
    for (const el of document.querySelectorAll('[data-serapeo-controles]')) el.hidden = false
    delete globalThis.__serapeo
  }

  // ── En la extensión ──
  let anterior = 0
  /** La pestaña tal como se ve, o null si Chrome no logra leerla tras varios intentos («image readback failed»). */
  async function foto(tab, intentos = 4) {
    for (let n = 1; ; n++) {
      await pausa(anterior + RITMO - Date.now())
      const t = await chrome.tabs.get(tab.id)
      if (!t.active) throw new Error('se cambió de pestaña durante la captura')
      anterior = Date.now()
      try { return await createImageBitmap(await (await fetch(await chrome.tabs.captureVisibleTab(t.windowId, { format: 'png' }))).blob()) } catch (e) {
        if (!/quota|MAX_CAPTURE|readback|failed to capture/i.test(e.message)) throw e
        if (n >= intentos) return null
      }
    }
  }
  const lienzo = (w, h) => { const c = new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return x }
  const aBlob = (x, formato) => x.canvas.convertToBlob(formato === 'png' ? { type: 'image/png' } : { type: 'image/jpeg', quality: 0.92 })

  /** Rótulo sobre un tramo que no se pudo fotografiar entero: dice qué va ahí. */
  function rotular(x, [cx, cy, w, h], escena, d, entero) {
    x.save(); x.beginPath(); x.rect(cx, cy, w, h); x.clip()
    if (entero) { x.fillStyle = '#eef1f0'; x.fillRect(cx, cy, w, h); x.strokeStyle = '#cfd5d2'; x.lineWidth = 2 * d; x.beginPath(); for (let i = -h; i < w; i += 28 * d) { x.moveTo(cx + i, cy + h); x.lineTo(cx + i + h, cy) } x.stroke() }
    const a = 76 * d, y = entero ? cy + (h - a) / 2 : cy + 16 * d, ancho = Math.min(w - 32 * d, 620 * d), izq = cx + (w - ancho) / 2
    x.fillStyle = '#0b1333'; x.fillRect(izq, y, ancho, a)
    x.textAlign = 'center'; x.fillStyle = '#a9baff'; x.font = `600 ${22 * d}px system-ui, sans-serif`
    x.fillText(escena ? 'Aquí va el scrollytelling' : 'Aquí falta un tramo', cx + w / 2, y + 32 * d, ancho - 24 * d)
    x.fillStyle = '#f4f6f5'; x.font = `400 ${15 * d}px system-ui, sans-serif`
    x.fillText([escena?.nombre?.replace(/\s+/g, ' ').slice(0, 60), entero ? 'Chrome no pudo fotografiarlo' : 'sin su vídeo o animación'].filter(Boolean).join(' · '), cx + w / 2, y + 58 * d, ancho - 24 * d)
    x.restore()
  }

  /** Alturas en las que se para: las que cubren la página y, en cada escena, doce repartidas por su recorrido. */
  function paradas(alto, vista, escenas = [], porEscena = 12) {
    const ultima = Math.max(0, alto - vista), ys = new Map()
    for (let y = 0; y < ultima; y += vista) ys.set(Math.round(y), [])
    ys.set(Math.round(ultima), [])
    escenas.forEach((e, n) => {
      for (let k = 0; k < porEscena; k++) {
        const y = Math.round(Math.min(ultima, Math.max(0, e.inicio + ((e.fin - e.inicio) * k) / (porEscena - 1))))
        ys.set(y, [...(ys.get(y) || []), [n, k + 1]])
      }
    })
    return [...ys].sort((a, b) => a[0] - b[0]).map(([y, de]) => ({ y, une: y % vista === 0 || y === Math.round(ultima), de }))
  }

  /** Qué cambia en una escena al bajar: por elemento y propiedad, su valor en cada parada; y si cada vídeo lo mueve el scroll. */
  function movimiento(tomas) {
    const es = tomas.map((t) => t.estado).filter(Boolean), elementos = [], videos = []
    es[0]?.elementos.forEach((e, i) => {
      const suyos = es.map((x) => x.elementos[i])
      if (suyos.some((s) => s?.ruta !== e.ruta)) return // la escena cambió de elementos
      const cambia = ['transform', 'opacity', 'clipPath', 'filter'].filter((p) => new Set(suyos.map((s) => s[p])).size > 1)
      if (cambia.length) elementos.push({ elemento: e.ruta, ...Object.fromEntries(cambia.map((p) => [p, suyos.map((s) => s[p])])) })
    })
    es[0]?.videos.forEach((v, i) => {
      const suyos = es.map((x) => x.videos[i]).filter(Boolean), tiempos = suyos.map((s) => s.tiempo)
      videos.push({ src: v.src, conScroll: suyos.every((s) => s.parado) && new Set(tiempos).size > 1, dura: Math.max(...suyos.map((s) => s.dura)), tiempos })
    })
    return { alturas: tomas.map((t) => t.y), elementos, videos }
  }

  // Windows-1252, lo que entiende una letra de serie de PDF. Lo que no esté ahí se queda solo en la imagen.
  const RAROS = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'œ': 156, 'Œ': 140 }
  const enHex = (t) => [...t].map((c) => RAROS[c] ?? c.charCodeAt(0)).filter((n) => n >= 32 && n < 256 && !(n > 126 && n < 128)).map((n) => n.toString(16).padStart(2, '0')).join('')
  /** El texto de la hoja, invisible y en su sitio: el PDF se puede buscar y copiar. */
  const capaTexto = (h, a) => (h.texto?.length ? `BT 3 Tr ${h.texto.map(({ t, x, y, w, h: alto }) => {
    const hex = enHex(t), cuerpo = Math.max(1, alto * 0.75 * 0.8)
    return hex && `/F ${cuerpo.toFixed(1)} Tf ${Math.min(400, Math.max(20, (100 * w * 0.75) / (hex.length / 2 * cuerpo * 0.5))).toFixed(0)} Tz 1 0 0 1 ${(x * 0.75).toFixed(1)} ${(a - (y + alto * 0.8) * 0.75).toFixed(1)} Tm <${hex}> Tj`
  }).filter(Boolean).join('\n')} ET` : '')

  /** PDF con una imagen JPEG por página, a tamaño real (96 ppp → 72). */
  async function pdf(hojas) {
    const enc = new TextEncoder(), partes = [], sitios = [], letra = hojas.some((h) => h.texto?.length) && 3 + hojas.length * 3
    let largo = 0
    const poner = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); largo += b.length ?? b.size }
    const objeto = (n, ...xs) => { sitios[n] = largo; poner(`${n} 0 obj\n`); xs.forEach(poner); poner('\nendobj\n') }
    poner('%PDF-1.4\n')
    objeto(1, '<</Type/Catalog/Pages 2 0 R>>')
    objeto(2, `<</Type/Pages/Count ${hojas.length}/Kids[${hojas.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`)
    hojas.forEach((h, i) => {
      const n = 3 + i * 3, w = (h.ancho * 0.75 / h.dpr).toFixed(2), a = (h.alto * 0.75 / h.dpr).toFixed(2), dibujo = `q ${w} 0 0 ${a} 0 0 cm /I Do Q ${capaTexto(h, a)}`
      objeto(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${a}]/Resources<</XObject<</I ${n + 1} 0 R>>${letra ? `/Font<</F ${letra} 0 R>>` : ''}>>/Contents ${n + 2} 0 R>>`)
      objeto(n + 1, `<</Type/XObject/Subtype/Image/Width ${h.ancho}/Height ${h.alto}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${h.jpeg.size ?? h.jpeg.length}>>stream\n`, h.jpeg, '\nendstream')
      objeto(n + 2, `<</Length ${dibujo.length}>>stream\n${dibujo}\nendstream`)
    })
    if (letra) objeto(letra, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>')
    const xref = largo
    poner(`xref\n0 ${sitios.length}\n0000000000 65535 f \n${sitios.slice(1).map((s) => `${String(s).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${sitios.length}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`)
    return new Blob(partes, { type: 'application/pdf' })
  }

  /** Captura la pestaña entera. alPreparar(medidas) puede devolver { escenas, trozos }: bloques que además salen recortados.
   *  Devuelve { huecos: [{ y, escena, parcial }], fotos: [Blob], recortes: [{ trozo, blob }], tomas: [{ escena, n, y, estado, blob o null }], medidas }. */
  async function pagina(tab, { formato = 'png', avisar = () => {}, sigue = () => true, alPreparar } = {}) {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['medios.js', 'cifras.js', 'cosecha.js'] })
    const m = await enPagina(tab.id, preparar)
    try {
      // shortcut: hasta 200 000 px; una página sin fin seguiría cargando para siempre.
      m.alto = Math.min(2e5, await enPagina(tab.id, repasar, 2e5))
      const { escenas: es = [], trozos = [] } = (await alPreparar?.(m)) || {}, conocidas = es.length ? es : await enPagina(tab.id, escenas)
      const total = m.y + m.alto + (m.doc ? 0 : m.ventana - m.y - m.vista), pasos = paradas(m.alto, m.vista, es)
      const fotos = [], hojas = [], recortes = [], tomas = [], huecos = []
      let bien = 0, x = null, desde = 0, d = 1, W = 0
      const abrir = (y) => { desde = y; x = lienzo(W, Math.min(ALTO_MAX, total * d - y)) }
      const cerrar = async () => {
        if (formato === 'pdf') {
          const h = Math.round(W * 1.4142)
          for (let y = 0; y < x.canvas.height; y += h) { const p = lienzo(W, Math.min(h, x.canvas.height - y)); p.drawImage(x.canvas, 0, -y); hojas.push({ jpeg: await aBlob(p, 'jpg'), ancho: W, alto: p.canvas.height, dpr: d }) }
        } else fotos.push(await aBlob(x, formato))
        for (const t of trozos) {
          const a = Math.max(0, t.arriba * d - desde), b = Math.min(x.canvas.height, t.abajo * d - desde)
          if (b - a < 40) continue
          const p = lienzo(W, b - a); p.drawImage(x.canvas, 0, -Math.round(a)); recortes.push({ trozo: t, blob: await aBlob(p, 'jpg') })
        }
      }
      for (const [n, paso] of pasos.entries()) {
        if (!sigue()) throw new Error('cancelada')
        avisar(n, pasos.length)
        const y = await enPagina(tab.id, situar, paso.y)
        // Tras un tramo perdido ya no se insiste tanto en los siguientes.
        let b = await foto(tab, huecos.length ? 2 : 4), parcial = false
        if (!b) {
          await enPagina(tab.id, apagar, true)
          b = await foto(tab, 2); parcial = !!b
          await enPagina(tab.id, apagar, false)
        }
        if (b) bien++
        const escenaAqui = conocidas.find((e) => y + m.vista > e.inicio && y < e.fin + e.altoVisible)
        if ((!b || parcial) && paso.une) huecos.push({ y, escena: escenaAqui?.nombre || '', parcial })
        if (!W) { W = b?.width || Math.round(m.ancho * m.dpr); d = W / m.ancho; abrir(0) }
        if (paso.une) {
          // De la primera se aprovecha también lo que rodea a la caja que se desplaza.
          const [sx, sy, sw, sh, top] = n ? [m.x * d, m.y * d, m.cajaAncho * d, m.vista * d, (m.y + y) * d] : [0, 0, W, m.ventana * d, 0]
          for (;;) {
            if (b) x.drawImage(b, sx, sy, sw, sh, sx, top - desde, sw, sh)
            if (!b || parcial) rotular(x, [sx, top - desde, sw, sh], escenaAqui, d, !b)
            if (top + sh <= desde + x.canvas.height + 1 || desde + x.canvas.height >= Math.floor(total * d)) break
            await cerrar(); abrir(desde + x.canvas.height)
          }
        }
        const estados = paso.de.length ? await enPagina(tab.id, medir, paso.de.map(([e]) => e)) : []
        for (const [i, [escena, k]] of paso.de.entries()) {
          let blob = null
          if (b && !parcial) { const p = lienzo(b.width, b.height); p.drawImage(b, 0, 0); blob = await aBlob(p, 'jpg') }
          tomas.push({ escena, n: k, y, estado: estados[i], blob }) // sin foto queda igual su movimiento
        }
        b?.close()
      }
      if (!bien) throw new Error('Chrome no pudo leer la imagen de la ventana: déjala a la vista, sin minimizar, y repite')
      await cerrar()
      return { huecos, fotos: formato === 'pdf' ? [await pdf(hojas)] : fotos, recortes, tomas, medidas: m }
    } finally { await enPagina(tab.id, restaurar).catch(() => {}) }
  }
  // ── Un visor por páginas (Scribd): cada página, en su hoja ──
  /** Lleva a lo alto de la ventana el punto `c` de la página `n`, espera a que se cargue y mide las páginas a la vista. */
  async function ponerHoja(selector, n, c, cuales) {
    const { caja, tocados } = globalThis.__serapeo, hay = [...document.querySelectorAll(selector)], todas = cuales ? cuales.map((i) => hay[i]).filter(Boolean) : hay, hoja = todas[n]
    if (!hoja) return null
    const ir = () => caja.scrollBy({ top: hoja.getBoundingClientRect().top + c - (caja === document.scrollingElement ? 0 : caja.getBoundingClientRect().top), behavior: 'instant' })
    const aVista = () => todas.map((el, i) => [el, i, el.getBoundingClientRect()]).filter(([, , r]) => r.bottom > 1 && r.top < innerHeight - 1 && r.width > 1)
    // Tapada por el propio sitio (muestra de pago): se salta, no se destapa.
    const tapada = (el) => /blur|promo/i.test(`${el.className} ${el.parentElement.className}`) || !!el.querySelector('[class*="blur" i]')
    const lista = (el) => tapada(el) || (!el.classList.contains('not_visible') && !!el.querySelector('img,span,canvas,svg') && [...el.querySelectorAll('img')].every((i) => i.complete))
    ir()
    for (let t = Date.now(); Date.now() - t < 6000;) {
      await new Promise((r) => setTimeout(r, 80))
      if (aVista().every(([el]) => lista(el)) && document.fonts.status === 'loaded') break
    }
    ir() // al cargarse lo de alrededor, pudo moverse
    for (const el of document.querySelectorAll('body *')) {
      if (tocados.has(el) || el.contains(hoja) || !['fixed', 'sticky'].includes(getComputedStyle(el).position)) continue
      tocados.set(el, el.getAttribute('style'))
      el.style.setProperty('visibility', 'hidden', 'important')
    }
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 90)))
    const vistas = aVista().map(([el, i, r]) => {
      const texto = [], paseo = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rango = document.createRange()
      for (let nodo; (nodo = paseo.nextNode()) && texto.length < 5000;) {
        const t = nodo.data.replace(/\s+/g, ' ').trim()
        if (!t) continue
        rango.selectNodeContents(nodo)
        const q = rango.getBoundingClientRect()
        if (q.width > 0.5 && q.height > 0.5) texto.push({ t, x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height })
      }
      return { n: i, arriba: r.top, izq: r.left, ancho: r.width, alto: r.height, tapada: tapada(el), texto }
    })
    return { total: todas.length, vistas, ventana: innerHeight, ancho: document.documentElement.clientWidth }
  }
  /** Lee de la página `n` en adelante, hasta `ms`: baja deprisa para que el visor cargue cada una y devuelve su HTML con los estilos ya resueltos.
   *  Así se dibujan fuera de la pantalla, varias a la vez y al doble de tamaño, sin esperar a las dos fotos por segundo de Chrome. */
  async function leerHojas(selector, cuales, n, ms) {
    const { caja } = globalThis.__serapeo, hay = [...document.querySelectorAll(selector)], fin = Date.now() + ms, salida = []
    const tapada = (el) => /blur|promo/i.test(`${el.className} ${el.parentElement.className}`) || !!el.querySelector('[class*="blur" i]')
    const lista = (el) => !el.classList.contains('not_visible') && !!el.querySelector('img,span,canvas,svg') && [...el.querySelectorAll('img')].every((i) => i.complete)
    const PROPS = 'position,left,top,right,bottom,width,height,margin,padding,display,float,transform,transform-origin,font-family,font-size,font-weight,font-style,font-stretch,font-variant,line-height,letter-spacing,word-spacing,color,background-color,background-image,background-position,background-size,background-repeat,opacity,visibility,overflow,white-space,text-align,text-decoration,text-transform,text-indent,text-shadow,vertical-align,z-index,clip,clip-path,border-top,border-right,border-bottom,border-left,border-radius,box-sizing,direction,writing-mode,object-fit,object-position,mix-blend-mode,filter,-webkit-text-stroke,flex,flex-direction,justify-content,align-items,gap'.split(',')
    const fuentes = new Set()
    const copiar = (el, letras, tope) => {
      if (/^(script|style|link|iframe|noscript|video|audio)$/i.test(el.localName)) return null
      const c = el.localName === 'canvas' ? document.createElement('img') : el.cloneNode(false), e = getComputedStyle(el)
      if (el.localName === 'canvas') c.setAttribute('src', el.toDataURL())
      if (el.localName === 'img') { c.setAttribute('src', el.currentSrc || el.src); c.removeAttribute('srcset'); c.removeAttribute('loading') }
      for (const a of [...c.attributes]) if (/^on|^(class|id|jsaction|sizes)$|^data-/i.test(a.name)) c.removeAttribute(a.name)
      let t = PROPS.map((p) => `${p}:${e.getPropertyValue(p)}`).join(';')
      if (tope) t += ';position:relative;left:0;top:0;margin:0;transform:none'
      c.setAttribute('style', t)
      letras.add(e.fontFamily)
      for (const h of el.childNodes) { const x = h.nodeType === 3 ? h.cloneNode() : h.nodeType === 1 ? copiar(h, letras) : null; if (x) c.append(x) }
      return c
    }
    while (n < cuales.length && (Date.now() < fin || !salida.length)) {
      const el = hay[cuales[n]]
      if (!el) break
      if (tapada(el)) { salida.push({ tapada: true }); n++; continue }
      if (!lista(el)) {
        const ir = (x) => caja.scrollBy({ top: x.getBoundingClientRect().top - (caja === document.scrollingElement ? 0 : caja.getBoundingClientRect().top), behavior: 'instant' })
        // Se adelanta una página: los visores cargan las vecinas de la que está a la vista, y así llegan varias en el mismo viaje.
        const t = Date.now()
        let encima = cuales[n + 1] !== cuales[n] + 1 || !hay[cuales[n + 1]] || tapada(hay[cuales[n + 1]])
        ir(encima ? el : hay[cuales[n + 1]])
        while (!lista(el) && !tapada(el) && Date.now() - t < 6000) {
          await new Promise((r) => setTimeout(r, 20))
          if (!encima && Date.now() - t > 500) { encima = true; ir(el) }
        }
        if (tapada(el)) continue
        if (!lista(el)) return { fallo: 'una página no termina de cargar: repite en un momento' }
      }
      const r = el.getBoundingClientRect(), letras = new Set(), texto = [], paseo = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rango = document.createRange()
      for (let nodo; (nodo = paseo.nextNode()) && texto.length < 5000;) {
        const t = nodo.data.replace(/\s+/g, ' ').trim()
        if (!t) continue
        rango.selectNodeContents(nodo)
        const q = rango.getBoundingClientRect()
        if (q.width > 0.5 && q.height > 0.5) texto.push({ t, x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height })
      }
      const copia = copiar(el, letras, true)
      copia.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml')
      salida.push({ html: new XMLSerializer().serializeToString(copia), letras: [...letras], ancho: r.width, alto: r.height, texto })
      n++
    }
    // Dónde está cada letra: en las reglas que se dejan leer o, si no, en la hoja de estilos, que se pide aparte.
    const reglas = [], hojas = []
    for (const h of document.styleSheets) { try { for (const x of h.cssRules) if (x instanceof CSSFontFaceRule) reglas.push([x.cssText, h.href || location.href]) } catch { if (h.href) hojas.push(h.href) } }
    return { salida, n, reglas, hojas }
  }
  /** Traduce lo leído a imágenes. `traer` recuerda lo ya bajado: las letras y los fondos se repiten en todas las páginas. */
  function dibujante() {
    const memoria = new Map(), estilos = new Map()
    const traer = (u) => memoria.get(u) || memoria.set(u, (async () => {
      if (/^data:/.test(u)) return u
      const r = await fetch(u, { credentials: 'include', signal: AbortSignal.timeout(20000) })
      if (!r.ok) throw new Error(`falta una parte de la página (${r.status})`)
      const b = await r.blob()
      return new Promise((bien, mal) => { const l = new FileReader(); l.onload = () => bien(l.result); l.onerror = mal; l.readAsDataURL(b) })
    })()).get(u)
    const RUTA = /url\((?:&quot;|["']?)([^"')&]+(?:&amp;[^"')&]+)*)(?:&quot;|["']?)\)/g, limpia = (t) => t.replace(/&amp;/g, '&')
    const familia = (t) => t.replace(/["']/g, '').trim().toLowerCase()
    /** Cambia cada dirección por su contenido: una imagen SVG no puede pedir nada a la red. */
    const meter = async (t, patron, base) => {
      const us = [...new Set([...t.matchAll(patron)].map((m) => m[1]))], ds = new Map(await Promise.all(us.map(async (u) => [u, await traer(new URL(limpia(u), base).href)])))
      return t.replace(patron, (todo, u) => todo.replace(u, ds.get(u)))
    }
    async function letrasDe({ reglas, hojas }) {
      for (const h of hojas) if (!estilos.has(h)) estilos.set(h, fetch(h, { signal: AbortSignal.timeout(20000) }).then((r) => r.text()).then((t) => (t.match(/@font-face\s*{[^}]*}/g) || []).map((x) => [x, h])).catch(() => []))
      return [...reglas, ...(await Promise.all(hojas.map((h) => estilos.get(h)))).flat()]
    }
    /** El dibujo de una página: lienzo a `escala` veces su tamaño. */
    return async function dibujar(h, lectura, escala, base) {
      const pide = new Set(h.letras.flatMap((l) => l.split(',').map(familia))), caras = (await letrasDe(lectura)).filter(([t]) => pide.has(familia(/font-family:\s*([^;}]+)/i.exec(t)?.[1] || '')))
      const [cuerpo, ...letra] = await Promise.all([
        meter(h.html, /<img[^>]*?\ssrc="([^"]+)"/g, base).then((t) => meter(t, RUTA, base)),
        // de cada letra basta el primer formato que Chrome entiende
        ...caras.map(([t, de]) => { const u = /url\(["']?([^"')]+\.(?:woff2?|ttf|otf)[^"')]*|data:[^"')]+)["']?\)/i.exec(t)?.[1] || /url\(["']?([^"')]+)/.exec(t)?.[1]; return u ? traer(new URL(u, de).href).then((d) => t.replace(/src:[^;}]+/gi, '').replace(/}\s*$/, `;src:url(${d})}`)) : '' }),
      ])
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${h.ancho * escala}" height="${h.alto * escala}" viewBox="0 0 ${h.ancho} ${h.alto}"><style>${letra.join('').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style><foreignObject width="100%" height="100%">${cuerpo}</foreignObject></svg>`
      const im = new Image()
      im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
      await im.decode()
      const x = lienzo(h.ancho * escala, h.alto * escala)
      x.drawImage(im, 0, 0, x.canvas.width, x.canvas.height)
      return x
    }
  }
  // Unos hilos que comprimen a la vez. Se crean con la primera página y se sueltan al terminar.
  let hilos = null
  function comprimir(x, calidad) {
    hilos ||= { n: 0, espera: new Map(), todos: Array.from({ length: Math.min(6, Math.max(2, (navigator.hardwareConcurrency || 4) - 1)) }, () => {
      const w = new Worker('jpeg.js')
      w.onmessage = ({ data }) => { const p = hilos?.espera.get(data.id); hilos?.espera.delete(data.id); data.error ? p?.[1](new Error(data.error)) : p?.[0](data.blob) }
      return w
    }) }
    const id = hilos.n++, imagen = x.canvas.transferToImageBitmap()
    return new Promise((bien, mal) => { hilos.espera.set(id, [bien, mal]); hilos.todos[id % hilos.todos.length].postMessage({ id, imagen, calidad }, [imagen]) })
  }
  const soltarHilos = () => { hilos?.todos.forEach((w) => w.terminate()); hilos?.espera.forEach(([, mal]) => mal(new Error('cancelada'))); hilos = null }
  /** ¿El dibujo es la página? Se compara con una foto de verdad, celda a celda: una letra o una imagen que falte se nota. */
  function parecido(a, b) {
    const w = 96, h = Math.max(8, Math.round(w * a.height / a.width)), leer = (c) => { const x = lienzo(w, h); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return x.getImageData(0, 0, w, h).data }
    const p = leer(a), q = leer(b)
    let malas = 0, suma = 0
    for (let i = 0; i < p.length; i += 4) { const d = (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2])) / 3; suma += d; if (d > 48) malas++ }
    return { media: suma / (w * h), malas: malas / (w * h) }
  }
  const IGUALES = { media: 7, malas: 0.02 }
  /** Dibuja la primera página que se deja ver y la compara con su foto. true si sale igual, false si todas están tapadas; lanza el motivo si no sirve. */
  async function muestraIgual(tab, selector, cuales, dibujar) {
    let k = 0, m, v
    for (; k < cuales.length && !v; k++) {
      m = await enPagina(tab.id, ponerHoja, selector, k, 0, cuales)
      const x = m?.vistas.find((x) => x.n === k)
      if (!x) throw new Error('la página no está a la vista')
      if (!x.tapada) v = x
    }
    if (!v) return false
    const l = await enPagina(tab.id, leerHojas, selector, [cuales[v.n]], 0, 0), h = l?.salida?.[0], real = await foto(tab)
    if (!h?.html || !real || v.izq < -2 || v.izq + v.ancho > m.ancho + 2) throw new Error('la muestra no se pudo fotografiar')
    const d = real.width / m.ancho, a = Math.max(0, v.arriba), b = Math.min(m.ventana, v.arriba + v.alto), dibujo = await dibujar(h, l, 2, tab.url)
    const trozo = (de, x, y, w, alto) => { const c = lienzo(v.ancho, b - a); c.drawImage(de, x, y, w, alto, 0, 0, v.ancho, b - a); return c.canvas }
    const { media, malas } = parecido(trozo(real, v.izq * d, a * d, v.ancho * d, (b - a) * d), trozo(dibujo.canvas, 0, (a - v.arriba) * 2, v.ancho * 2, (b - a) * 2))
    real.close()
    if (media > IGUALES.media || malas > IGUALES.malas) throw new Error(`el dibujo no sale como la página (${media.toFixed(1)} de diferencia, ${(malas * 100).toFixed(1)} % distinto)`)
    return true
  }
  /** Las páginas de un visor, dibujadas fuera de la pantalla: { salida, tapadas }. Lanza si el dibujo no sale como la página, y entonces se fotografían. */
  async function hojasRapidas(tab, selector, cuales, { avisar, sigue, soloTexto }) {
    const dibujar = dibujante(), salida = Array(cuales.length)
    let tapadas = 0, hechas = 0
    if (!soloTexto && !(await muestraIgual(tab, selector, cuales, dibujar))) return { salida: [], tapadas: cuales.length }
    // Mientras la página carga las siguientes, aquí se dibujan las leídas.
    const cola = [], una = async (h, i, lectura) => {
      if (soloTexto) { salida[i] = { texto: h.texto, num: cuales[i] + 1 }; return avisar(++hechas, cuales.length) }
      const x = await dibujar(h, lectura, 2, tab.url), { width, height } = x.canvas
      salida[i] = { jpeg: await comprimir(x, 0.86), ancho: width, alto: height, dpr: 2, texto: h.texto, num: cuales[i] + 1 }
      avisar(++hechas, cuales.length)
    }
    for (let n = 0; n < cuales.length;) {
      if (!sigue()) throw new Error('cancelada')
      const t = await enPagina(tab.id, leerHojas, selector, cuales, n, 700)
      if (t?.fallo) throw new Error(t.fallo)
      if (!t?.salida.length) throw new Error('el visor cambió mientras se leía: recarga la página y repite')
      t.salida.forEach((h, k) => { if (h.tapada) { tapadas++; avisar(++hechas, cuales.length) } else { const p = una(h, n + k, t); p.catch(() => {}); cola.push(p) } })
      n = t.n
      if (cola.length > 24) await Promise.all(cola.splice(0, cola.length - 12)) // que no se amontonen lienzos en memoria
    }
    await Promise.all(cola)
    return { salida: salida.filter(Boolean), tapadas }
  }
  /** Devuelve { hojas: [{ jpeg, ancho, alto, texto, num }], tapadas }. `cuales`: qué páginas, desde 0. Primero por la vía rápida; si no, con fotos de la ventana.
   *  En las fotos cada página se une con los tramos que hagan falta y se mide en cada foto: si la web mueve algo, no se descuadra. */
  async function hojas(tab, selector, { avisar = () => {}, sigue = () => true, cuales, soloTexto = false } = {}) {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['medios.js', 'cifras.js', 'cosecha.js'] })
    await enPagina(tab.id, preparar)
    const salida = [], abiertas = new Map()
    let n = 0, c = 0, total = 1, tapadas = 0, quieto = 0
    try {
      cuales ||= Array.from({ length: await enPagina(tab.id, (s) => document.querySelectorAll(s).length, selector) }, (_, i) => i)
      const rapida = await hojasRapidas(tab, selector, cuales, { avisar, sigue, soloTexto }).catch((e) => { if (e.message === 'cancelada') throw e; console.info('Serapeo: sin vía rápida,', e.message); return null })
      if (rapida) { if (!rapida.salida.length) throw new Error('el sitio no deja ver ninguna de esas páginas'); return { hojas: rapida.salida, tapadas: rapida.tapadas, rapida: true } }
      while (n < total) {
        if (!sigue()) throw new Error('cancelada')
        const m = await enPagina(tab.id, ponerHoja, selector, n, c, cuales)
        if (!m?.vistas.length) throw new Error('el visor cambió mientras se leía: recarga la página y repite')
        total = m.total
        const b = await foto(tab)
        if (!b) throw new Error('Chrome no pudo leer la imagen de la ventana: déjala a la vista, sin minimizar, y repite')
        const d = b.width / m.ancho, antes = `${n}:${c}`
        for (const v of m.vistas) {
          if (v.n < n) continue
          if (v.izq < -2 || v.izq + v.ancho > m.ancho + 2) throw new Error('la página no cabe a lo ancho: agranda la ventana y repite')
          const h = abiertas.get(v.n) || { x: v.tapada ? null : lienzo(v.ancho * d, v.alto * d), hecho: 0, ...v }
          abiertas.set(v.n, h)
          const desde = Math.max(0, -v.arriba), hasta = Math.min(v.alto, m.ventana - v.arriba)
          if (desde > h.hecho + 1.5) continue // queda un hueco: se vuelve a por él
          h.x?.drawImage(b, v.izq * d, (v.arriba + desde) * d, v.ancho * d, (hasta - desde) * d, 0, desde * d, v.ancho * d, (hasta - desde) * d)
          h.hecho = v.tapada ? v.alto : Math.max(h.hecho, hasta)
        }
        b.close()
        while (abiertas.get(n)?.hecho >= abiertas.get(n)?.alto - 1.5) {
          const h = abiertas.get(n)
          abiertas.delete(n++)
          if (h.x) salida.push({ jpeg: await comprimir(h.x, 0.92), ancho: h.x.canvas.width, alto: h.x.canvas.height, dpr: d, texto: h.texto, num: cuales[n - 1] + 1 }); else tapadas++
        }
        c = abiertas.get(n)?.hecho || 0
        avisar(Math.min(n, total), total)
        quieto = `${n}:${c}` === antes ? quieto + 1 : 0
        if (quieto > 3) throw new Error('una página no termina de cargar: repite en un momento')
      }
      if (!salida.length) throw new Error('el sitio no deja ver ninguna página')
      return { hojas: salida, tapadas }
    } finally { soltarHilos(); await enPagina(tab.id, restaurar).catch(() => {}) }
  }
  /** Ancho y alto de un JPEG, de su cabecera: abrir la imagen entera solo para medirla era lo que más tardaba. null si no es JPEG. */
  function medirJpeg(b) {
    if (b[0] !== 0xff || b[1] !== 0xd8) return null
    for (let i = 2; i + 9 < b.length;) {
      if (b[i] !== 0xff) return null
      const m = b[i + 1]
      if (m === 0xff) { i++; continue }
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { alto: b[i + 5] << 8 | b[i + 6], ancho: b[i + 7] << 8 | b[i + 8], colores: b[i + 9] }
      i += 2 + (b[i + 2] << 8 | b[i + 3])
    }
    return null
  }
  return { pagina, hojas, pdf, medirJpeg, paradas, movimiento, enPagina, escenas, pausa }
})()
if (typeof module !== 'undefined') module.exports = CAPTURA
