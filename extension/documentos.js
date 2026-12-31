// Reconoce documentos: por su dirección (Drive, Google Docs, Scribd, SlideShare, Dropbox…) o por el archivo al que llevan.
// Funciones puras: las usan la página, el panel, el fondo y las pruebas de Node.
var DOCUMENTOS = globalThis.DOCUMENTOS || (() => {
  const ARCHIVO = /\.(pdf|docx?|xls[xmb]?|ppt[xm]?|pps[xm]?|odt|ods|odp|rtf|txt|csv|tsv|md|epub|mobi|azw3|djvu|cb[rz]|tex|ps|pages|numbers|key|ipynb|vsdx?|dwg|dxf|psd|ai|srt|vtt|zip|rar|7z|tar|gz|tgz)$/i
  const url = (u) => { try { return new URL(u) } catch { return null } }
  const decodificar = (t) => { try { return decodeURIComponent(t.replace(/\+/g, ' ')) } catch { return t } }
  const extension = (nombre) => ARCHIVO.exec(nombre || '')?.[1].toLowerCase() || ''

  // Lo que Google deja sacar de cada tipo de archivo suyo; el primero es el que se ofrece.
  const GOOGLE = {
    document: ['Google Docs', ['pdf', 'docx', 'odt', 'epub', 'txt', 'md', 'rtf']],
    spreadsheets: ['Google Sheets', ['xlsx', 'pdf', 'csv', 'ods']],
    presentation: ['Google Slides', ['pdf', 'pptx', 'odp', 'txt']],
    drawings: ['Google Drawings', ['pdf', 'png', 'svg']],
  }
  const exportar = (tipo, id, ext, { cuenta = '', hoja = '', clave = '' } = {}) => {
    const base = `https://docs.google.com/${tipo}/${cuenta ? `u/${cuenta}/` : ''}d/${id}/export`
    const q = new URLSearchParams()
    if (tipo === 'document' || tipo === 'spreadsheets') q.set('format', ext)
    if (ext === 'csv' && hoja) q.set('gid', hoja) // CSV solo lleva una hoja: la que está abierta
    if (clave) q.set('resourcekey', clave)
    return base + (tipo === 'document' || tipo === 'spreadsheets' ? '' : `/${ext}`) + (String(q) && `?${q}`)
  }
  /** Direcciones de un archivo de Drive cuyo tipo no se conoce: el archivo tal cual o, si nació en Google, su versión para bajar. */
  const deDrive = (id, o = {}) => {
    const q = new URLSearchParams({ id, export: 'download', confirm: 't' })
    if (o.cuenta) q.set('authuser', o.cuenta)
    if (o.clave) q.set('resourcekey', o.clave)
    return [`https://drive.usercontent.google.com/download?${q}`, exportar('document', id, 'pdf', o), exportar('spreadsheets', id, 'xlsx', o), exportar('presentation', id, 'pdf', o)]
  }

  /** El documento al que lleva una dirección, o null.
   *  { clave, sitio, nombre, formatos: [[extensión, [direcciones]]] } se baja; { …, modo: 'paginas' | 'laminas' } hay que armarlo desde la página. */
  function deEnlace(u, nivel = 0) {
    const p = url(u)
    if (!p || !/^https?:$/.test(p.protocol) || u.length > 8192) return null
    const h = p.hostname.replace(/^www\./, ''), ruta = p.pathname, q = p.searchParams
    const uno = (sitio, clave, nombre, direccion, ext = extension(nombre)) => ({ clave, sitio, nombre, formatos: [[ext, [direccion]]] })

    // Visores que llevan dentro la dirección del archivo.
    const dentro = h === 'docs.google.com' && /^\/(a\/[^/]+\/)?(viewer|gview)$/.test(ruta) ? q.get('url')
      : h === 'view.officeapps.live.com' ? q.get('src') : /\/viewer\.html$/.test(ruta) ? q.get('file') : ''
    if (dentro) {
      const real = url(dentro) || (nivel ? null : url(new URL(dentro, p).href))
      if (!real || nivel) return null
      return deEnlace(real.href, 1) || (/^https?:$/.test(real.protocol) ? uno(real.hostname.replace(/^www\./, ''), real.href, decodificar(real.pathname.split('/').pop()), real.href) : null)
    }

    const cuenta = ruta.match(/\/u\/(\d+)\//)?.[1] || q.get('authuser')?.match(/^\d+$/)?.[0] || '', clave = q.get('resourcekey') || ''
    if (h === 'docs.google.com') {
      const m = ruta.match(/^\/(?:a\/[^/]+\/)?(document|spreadsheets|presentation|drawings)\/(?:u\/\d+\/)?d\/(e\/)?([\w-]{20,})/)
      if (m) {
        const [, tipo, publicado, id] = m, [sitio, formatos] = GOOGLE[tipo], o = { cuenta, clave, hoja: (p.hash + p.search).match(/gid=(\d+)/)?.[1] }
        // Publicado en la web: solo las hojas de cálculo dan su archivo.
        if (publicado) return tipo === 'spreadsheets' ? { clave: id, sitio, nombre: '', formatos: ['xlsx', 'pdf', 'csv'].map((x) => [x, [`https://docs.google.com/spreadsheets/d/e/${id}/pub?output=${x}`]]) } : null
        return { clave: id, sitio, nombre: '', formatos: formatos.map((x) => [x, [exportar(tipo, id, x, o)]]) }
      }
    }
    if (h === 'drive.google.com' || h === 'drive.usercontent.google.com') {
      const id = ruta.match(/^\/(?:a\/[^/]+\/)?file\/(?:u\/\d+\/)?d\/([\w-]{15,})/)?.[1] || (/^\/(open|uc|download)$/.test(ruta) && q.get('id')) || ''
      return /^[\w-]{15,}$/.test(id) ? { clave: id, sitio: 'Google Drive', nombre: '', formatos: [['', deDrive(id, { cuenta, clave })]] } : null
    }
    if (h === 'scribd.com' || /^[a-z]{2}\.scribd\.com$/.test(h)) {
      const m = ruta.match(/^\/(?:[a-z]{2}\/)?(?:document|doc|presentation)\/(\d+)(?:\/([^/]+))?/)
      return m && { clave: `scribd:${m[1]}`, sitio: 'Scribd', nombre: decodificar(m[2] || '').replace(/-/g, ' '), modo: 'paginas', formatos: ['pdf', 'zip', 'txt'].map((x) => [x, []]) }
    }
    if (h === 'slideshare.net' || /^[a-z]{2}\.slideshare\.net$/.test(h)) {
      const m = ruta.match(/^\/(?:slideshow|presentation|document)\/([^/]+)\/(\d+)/)
      return m && { clave: `slideshare:${m[2]}`, sitio: 'SlideShare', nombre: decodificar(m[1]).replace(/-/g, ' '), modo: 'laminas', formatos: ['pdf', 'pptx', 'zip'].map((x) => [x, []]) }
    }
    if (h === 'issuu.com') {
      const m = ruta.match(/^\/([^/]+)\/docs\/([^/]+)/)
      return m && { clave: `issuu:${m[1]}/${m[2]}`.toLowerCase(), sitio: 'Issuu', nombre: decodificar(m[2]).replace(/[-_]+/g, ' ').trim(), modo: 'laminas', formatos: ['pdf', 'pptx', 'zip'].map((x) => [x, []]) }
    }
    if (h === 'academia.edu' || h.endsWith('.academia.edu')) {
      const m = ruta.match(/^\/(\d{4,})(?:\/([^/]+))?/) // el archivo se llama de otra forma: su número está en la página
      return m && { clave: `academia:${m[1]}`, sitio: 'Academia', nombre: decodificar(m[2] || '').replace(/_/g, ' '), modo: 'adjunto', formatos: [['pdf', []]] }
    }
    if (h === 'dropbox.com' && /^\/(scl\/f[io]|sh?)\//.test(ruta)) {
      const n = new URL(p); n.searchParams.set('dl', '1'); n.searchParams.delete('raw')
      const nombre = decodificar(ruta.split('/').pop()), carpeta = /^\/(scl\/fo|sh)\//.test(ruta)
      return uno('Dropbox', p.origin + ruta, carpeta ? '' : nombre, n.href, carpeta ? 'zip' : extension(nombre))
    }
    if (/\.sharepoint\.com$/.test(h) && /^\/:[wxpbt]:\//.test(ruta)) {
      const n = new URL(p); n.searchParams.set('download', '1')
      return uno('SharePoint', p.origin + ruta, '', n.href)
    }
    if (h === 'github.com') {
      const m = ruta.match(/^(\/[^/]+\/[^/]+)\/blob\/(.+)$/), nombre = m && decodificar(m[2].split('/').pop())
      return m && extension(nombre) ? uno('GitHub', p.origin + ruta, nombre, `${p.origin}${m[1]}/raw/${m[2]}`) : null
    }
    if (h === 'arxiv.org') {
      const m = ruta.match(/^\/(?:abs|pdf|html)\/([\w.-]+(?:\/\d+)?)$/), id = m?.[1].replace(/\.pdf$/, '')
      return m ? uno('arXiv', `arxiv:${id}`, `arXiv ${id.replace('/', '-')}.pdf`, `https://arxiv.org/pdf/${id}`) : null
    }
    // Un archivo suelto. /wiki/Archivo:x.pdf es su página, no el archivo.
    const nombre = decodificar(ruta.split('/').pop())
    return ARCHIVO.test(nombre) && !/\/wiki\/[^/]+:/.test(ruta) ? uno(h, p.origin + ruta + p.search, nombre, p.href) : null
  }

  /** En la página: el documento abierto, con su título y lo que hace falta para armarlo. null si no hay ninguno. */
  function abierto() {
    let d = deEnlace(location.href)
    if (!d && document.contentType === 'application/pdf') d = { clave: location.href, sitio: location.hostname.replace(/^www\./, ''), nombre: decodificar(location.pathname.split('/').pop()), formatos: [['pdf', [location.href]]] }
    // Un visor dentro de la página: cuenta si ocupa un buen trozo de la ventana.
    if (!d) for (const v of document.querySelectorAll('iframe[src],embed[src],object[data]')) {
      const r = v.getBoundingClientRect(), src = v.src || v.data
      if (r.width * r.height < innerWidth * innerHeight * 0.25 || !v.checkVisibility()) continue
      d = deEnlace(src) || (v.type === 'application/pdf' && /^https?:/.test(src) ? { clave: src, sitio: location.hostname.replace(/^www\./, ''), nombre: '', formatos: [['pdf', [src]]] } : null)
      if (d && !d.modo) break
      d = null
    }
    if (!d) return null
    const titulo = document.title.replace(/^\(\d+\+?\)\s*/, '')
    if (/^Google/.test(d.sitio)) d.nombre = titulo.replace(/ [-–] [^-–]*Google[^-–]*$/, '') || d.nombre
    else if (d.modo) d.nombre = document.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim() || titulo.split(' | ')[0] || d.nombre
    else d.nombre ||= titulo
    if (d.modo === 'paginas') {
      d.paginas = document.querySelectorAll(HOJA).length
      if (!d.paginas) return null // un libro o un documento retirado: no hay páginas a la vista
    }
    return deSuPagina(d, document)
  }
  const deSuPagina = (d, doc) => (d.modo === 'adjunto' ? conAdjunto(d, doc) : d.modo !== 'laminas' ? d : /^issuu:/.test(d.clave) ? conIssuu(d, doc) : conLaminas(d, doc))
  /** Issuu: cada página es una imagen pública numerada. La página lista también documentos recomendados: solo vale el de esta dirección. */
  function conIssuu(d, doc) {
    const suya = d.clave.slice(6).replace('/', '/docs/')
    for (const s of doc.scripts) {
      if (!s.textContent.includes('docUrl')) continue
      const ficha = s.textContent.replaceAll('\\"', '"').replaceAll('\\/', '/').match(/[^{}]*"docUrl":"[^"]*"[^{}]*/g)?.find((x) => /"docUrl":"([^"]*)"/.exec(x)[1].toLowerCase() === suya)
      const id = /"documentId":"([\w-]+)"/.exec(ficha || '')?.[1]
      if (id) return paginasIssuu({ ...d, base: `https://image.isu.pub/${id}/jpg/page_` }, Math.min(1000, Number(/"pageCount":(\d+)/.exec(ficha)?.[1]) || 0))
    }
    const portada = doc.querySelector('meta[property="og:image"],meta[name="twitter:image"]')?.content, id = /image\.isu\.pub\/([\w-]+)\/jpg\/page_\d+/.exec(portada || '')?.[1]
    return id ? paginasIssuu({ ...d, base: `https://image.isu.pub/${id}/jpg/page_`, paginas: 0 }) : null
  }
  const paginasIssuu = (d, n = d.paginas) => ({ ...d, paginas: n, laminas: Array.from({ length: n }, (_, i) => ['.jpg', '_thumb_large.jpg'].map((x) => `${d.base}${i + 1}${x}`)) })
  /** Cuántas páginas numeradas existen: tanteos a la vez y luego por mitades. `existe(n)` → promesa de sí o no. */
  async function contar(existe) {
    const saltos = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024], hay = await Promise.all(saltos.map(existe)), corte = hay.indexOf(false)
    if (!hay[0]) return 0
    if (corte < 0) return 1000
    let a = saltos[corte - 1], b = saltos[corte]
    while (b - a > 1) { const m = (a + b) >> 1; (await existe(m)) ? a = m : b = m }
    return Math.min(a, 1000)
  }
  /** Academia: el PDF que subió el autor. Sin sesión el sitio da una página de aviso, y `comprobar` lo dice. */
  function conAdjunto(d, doc) {
    const ids = new Set([...doc.querySelectorAll('a[href*="/attachments/"]')].map((a) => /\/attachments\/(\d+)/.exec(a.getAttribute('href'))?.[1]).filter(Boolean))
    if (!ids.size) for (const s of doc.scripts) for (const m of s.textContent.matchAll(/"(?:downloadable_)?attachments"\s*:\s*\[\s*{\s*"id"\s*:\s*(\d+)/g)) ids.add(m[1])
    if (!ids.size) return null
    const { modo, ...resto } = d, id = [...ids][0]
    return { ...resto, formatos: [['', [`https://www.academia.edu/attachments/${id}/download_file`, `https://www.academia.edu/download/${id}/documento.pdf`]]] }
  }
  /** Las láminas de una presentación, cada una en su mayor tamaño. `doc` es la página abierta o la que se leyó de un enlace pegado. null si no hay. */
  function conLaminas(d, doc) {
    let s = null
    try { s = JSON.parse(doc.getElementById('__NEXT_DATA__').textContent).props.pageProps.slideshow } catch {}
    if (s && `slideshare:${s.id}` !== d.clave) s = null // al pasar a otra sin recargar, esos datos son de la anterior
    const vistas = doc.querySelectorAll('[data-testid="vertical-slide-image"]'), total = s?.totalSlides || vistas.length
    const medidas = `${vistas[0]?.getAttribute('src') || ''} ${vistas[0]?.getAttribute('srcset') || ''}`.split(/[\s,]+(?=https:)|\s+/)
      .map((u) => u.match(/^(https:\/\/image\.slidesharecdn\.com\/.+-)1-(\d+)(\.(?:jpe?g|webp|png)\S*)$/)).filter(Boolean).sort((a, b) => b[2] - a[2])
    if (!medidas.length || !total) return null
    // La mayor primero; si a una lámina le falta ese tamaño, la siguiente.
    return { ...d, paginas: Math.min(total, 1000), laminas: Array.from({ length: Math.min(total, 1000) }, (_, n) => medidas.map((m) => `${m[1]}${n + 1}-${m[2]}${m[3]}`)) }
  }
  /** Lo mismo desde el HTML de un enlace, sin abrirlo. */
  function deHtml(u, html) {
    const d = deEnlace(u)
    if (!d?.modo || d.modo === 'paginas') return null
    const doc = new DOMParser().parseFromString(html, 'text/html')
    d.nombre = doc.querySelector('h1')?.textContent.replace(/\s+/g, ' ').trim() || d.nombre
    return deSuPagina(d, doc)
  }
  /** «1-5, 8, 20-» → [0, 1, 2, 3, 4, 7, 19…]. Vacío es todo; null si no se entiende o no queda ninguna. */
  function rango(texto, total) {
    const n = new Set()
    if (!String(texto).trim()) return Array.from({ length: total }, (_, i) => i)
    for (const t of String(texto).replace(/\s*[-–]\s*/g, '-').split(/[,;\s]+/).filter(Boolean)) {
      const m = t.match(/^(\d+)?(-)?(\d+)?$/)
      if (!m || !(m[1] || m[3])) return null
      const a = m[1] ? +m[1] : 1, b = m[2] ? (m[3] ? +m[3] : total) : a
      for (let i = Math.max(1, Math.min(a, b)); i <= Math.min(total, Math.max(a, b)); i++) n.add(i - 1)
    }
    return n.size ? [...n].sort((a, b) => a - b) : null
  }
  const HOJA = '.outer_page' // cada página del visor de Scribd

  /** El nombre que da el servidor en Content-Disposition. '' si no da ninguno. */
  function nombreServidor(cabecera) {
    const largo = /filename\*\s*=\s*(?:UTF-8|ISO-8859-1)?'[^']*'([^;]+)/i.exec(cabecera || '')?.[1]
    if (largo) return decodificar(largo.trim().replace(/\+/g, '%2B'))
    const n = /filename\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;]+))/i.exec(cabecera || '')
    return (n?.[1]?.replace(/\\(.)/g, '$1') ?? n?.[2] ?? '').trim()
  }
  const POR_MIME = { 'application/pdf': 'pdf', 'application/msword': 'doc', 'application/vnd.ms-excel': 'xls', 'application/vnd.ms-powerpoint': 'ppt', 'application/rtf': 'rtf', 'text/rtf': 'rtf', 'text/plain': 'txt', 'text/csv': 'csv', 'text/markdown': 'md', 'text/x-markdown': 'md', 'application/epub+zip': 'epub', 'application/zip': 'zip', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx', 'application/vnd.oasis.opendocument.text': 'odt', 'application/vnd.oasis.opendocument.spreadsheet': 'ods', 'application/vnd.oasis.opendocument.presentation': 'odp', 'image/png': 'png', 'image/svg+xml': 'svg' }
  // Lo que un servidor puede entregar sin ser un documento, pero sí un archivo corriente de Drive o Dropbox.
  const OTROS = /\.(jpe?g|png|gif|webp|avif|svg|bmp|tiff?|heic|mp4|webm|mov|m4v|mkv|avi|mp3|m4a|wav|ogg|opus|flac|json|xml|npz|npy|parquet|sqlite|stl|obj|step|ttf|otf|woff2?)$/i
  /** Nombre final: sin nada que Windows no admita y con una extensión conocida, nunca la de un programa. */
  function nombreFinal(nombre, mime, ext, limpio) {
    const base = limpio(nombre) || 'documento', suya = ext || POR_MIME[String(mime).split(';')[0].trim().toLowerCase()] || ''
    if (!ext && (ARCHIVO.test(base) || OTROS.test(base))) return base
    if (suya) return base.toLowerCase().endsWith(`.${suya}`) ? base : `${base.replace(ARCHIVO, '')}.${suya}`
    return `${base}.bin`
  }

  const FALLOS = { sesion: 'pide iniciar sesión o el dueño no permite descargarlo', falta: 'ya no existe o no tienes acceso', red: 'el sitio no contesta' }
  /** Primera dirección que entrega un archivo y no una página de aviso: { url, mime, nombre, peso }. Lanza el motivo si ninguna. */
  async function comprobar(direcciones, esRedLocal = () => false) {
    let motivo = 'red'
    for (const u of direcciones) {
      for (const method of ['HEAD', 'GET']) {
        try {
          const r = await fetch(u, { method, credentials: 'include', signal: AbortSignal.timeout(20000) })
          r.body?.cancel().catch(() => {})
          const mime = r.headers.get('content-type') || ''
          if (r.ok && !esRedLocal(r.url) && (!/^text\/html/i.test(mime) || /attachment/i.test(r.headers.get('content-disposition') || ''))) {
            return { url: u, mime, nombre: nombreServidor(r.headers.get('content-disposition')), peso: Number(r.headers.get('content-length')) || 0 }
          }
          if (r.ok || [401, 403].includes(r.status)) motivo = 'sesion'
          else if ([404, 410].includes(r.status) && motivo === 'red') motivo = 'falta'
          if (method === 'HEAD' && ![400, 403, 405, 501].includes(r.status)) break
        } catch { break }
      }
    }
    throw new Error(FALLOS[motivo])
  }

  return { deEnlace, deHtml, contar, paginasIssuu, rango, abierto, HOJA, deDrive, extension, nombreServidor, nombreFinal, comprobar, ARCHIVO }
})()
if (typeof module !== 'undefined') module.exports = DOCUMENTOS
