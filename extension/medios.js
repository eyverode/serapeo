// Funciones puras compartidas por el recolector (en la página), el panel y los tests de Node.
var MEDIOS = (() => {
  const PLATAFORMAS = [
    ['YouTube', /^(www\.|m\.|music\.)?youtube(-nocookie)?\.com\/(watch\?(.*&)?v=|(shorts|live|embed)\/[\w-])|^youtu\.be\/[\w-]/],
    ['Instagram', /^(www\.)?instagram\.com\/([\w.]+\/)?(p|reel|reels|tv)\/(?!audio\/)[\w-]+/],
    ['TikTok', /^(www\.|m\.)?tiktok\.com\/@[^/]+\/(video|photo)\/\d+/],
    ['X', /^(www\.|mobile\.)?(x|twitter)\.com\/\w+\/status\/\d+/],
    ['Facebook', /^(www\.|m\.|web\.)?facebook\.com\/(.+\/videos\/|reel\/|watch\/?\?v=|share\/[rv]\/)/],
    ['Vimeo', /^(www\.)?vimeo\.com\/\d+|^player\.vimeo\.com\/video\/\d+/],
    ['Twitch', /^(www\.)?twitch\.tv\/(videos\/\d+|\w+\/clip\/)|^clips\.twitch\.tv\/\w/],
    ['Reddit', /^(www\.|old\.)?reddit\.com\/r\/\w+\/comments\//],
    ['Pinterest', /^([a-z]{2}\.|www\.)?pinterest\.(com|[a-z]{2,3}|co\.[a-z]{2}|com\.[a-z]{2})\/pin\/\d+/],
    ['Threads', /^(www\.)?threads\.(net|com)\/@[^/]+\/post\//],
    ['Dailymotion', /^(www\.)?dailymotion\.com\/video\//],
  ]
  // tienda.mjs lo pone en true: la Chrome Web Store no admite bajar de YouTube.
  const TIENDA = false
  const VETADOS = /(^|\.)(youtube(-nocookie)?\.com|youtu\.be|googlevideo\.com|ytimg\.com)$/
  // «Bloquear sitios +18» (Ajustes), apagado de fábrica. Por palabras y dominios genéricos: Pornic es un pueblo y XXXLutz, una mueblería.
  const ADULTOS = /\.(xxx|porn|adult|sexy?)$|porn(?!ic)|xxx(?=[.-]|$)|hentai|nsfw/
  let sinAdultos = false
  const adulta = (u) => sinAdultos && ADULTOS.test(url(u)?.hostname || '')
  const vetada = (u) => (TIENDA && VETADOS.test(url(u)?.hostname || '')) || adulta(u)
  const motivo = (u) => (adulta(u) ? 'Los sitios +18 están bloqueados en Ajustes' : 'Serapeo no descarga de este sitio')
  /** Lee el ajuste y lo sigue mientras viva este contexto; se llama una vez en cada uno. */
  function seguirAdultos(alCambiar) {
    const poner = (v) => { sinAdultos = v === true; alCambiar?.() }
    chrome.storage.onChanged.addListener((c, zona) => { if (zona === 'local' && c.sinAdultos) poner(c.sinAdultos.newValue) })
    return chrome.storage.local.get('sinAdultos').then((r) => poner(r.sinAdultos))
  }
  /** La página se declara para adultos con la etiqueta que leen los filtros parentales. Se inyecta sola: no usa nada de fuera. */
  const paginaAdulta = () => [...document.querySelectorAll('meta[name="rating" i]')].some((m) => /^\s*(adult|mature|RTA-5042-1996-1400-1577-RTA)\s*$/i.test(m.content))
  const EXT = { imagen: 'jpg', gif: 'gif', video: 'mp4', audio: 'mp3' }

  function url(u) { try { return new URL(u) } catch { return null } }

  /** Plataforma cuyo vídeo solo baja entero con yt-dlp (el motor), o null. */
  function plataforma(u) {
    const p = url(u)
    if (!p || !/^https?:$/.test(p.protocol) || vetada(u)) return null
    const hit = PLATAFORMAS.find(([, re]) => re.test(p.host + p.pathname + p.search))
    if (!hit) return null
    return { nombre: hit[0], url: p.href }
  }

  // Portada de una cuenta y sus pestañas (reels, vídeos, fotos…): donde hay una rejilla que ordenar y filtrar.
  const PERFILES = [
    [/(^|\.)instagram\.com$/, /^\/(?!(?:explore|reels?|direct|accounts|stories|p|tv|about|legal|developer|web|challenge|notifications|archive|your_activity)(?:\/|$))[\w.]+(?:\/(?:reels|tagged|reposts|saved))?\/?$/],
    [/(^|\.)tiktok\.com$/, /^\/@[\w.-]+\/?$/],
    [/(^|\.)youtube\.com$/, /^\/(?:@[^/]+|(?:channel|c|user)\/[^/]+)(?:\/(?:featured|videos|shorts|streams|playlists|podcasts|releases|posts|community|search))?\/?$/],
    [/(^|\.)(?:x|twitter)\.com$/, /^\/(?!(?:home|explore|search|notifications|messages|settings|compose|i|jobs|login|signup|tos|privacy|hashtag)(?:\/|$))\w{1,15}(?:\/(?:media|with_replies|highlights|articles|likes))?\/?$/],
    [/(^|\.)threads\.(?:net|com)$/, /^\/@[\w.]+(?:\/(?:replies|media|reposts))?\/?$/],
    [/(^|\.)facebook\.com$/, /^\/(?!(?:watch|reels?|marketplace|groups|gaming|events|stories|messages|notifications|friends|bookmarks|saved|login|settings|help|photos?|share|hashtag|ads|pages|memories|search|(?:story|permalink|home|photo|login|video)\.php)(?:\/|$))[\w.-]+(?:\/(?:reels|reels_tab|videos|photos|photos_by|photos_albums))?\/?$/],
    [/(^|\.)pinterest\.[a-z.]+$/, /^\/(?!(?:pin|ideas|search|today|business|settings|login|signup|explore|homefeed|news_hub)(?:\/|$))[\w-]+(?:\/[^/]+)?\/?$/],
  ]
  function esPerfil(u) {
    const p = url(u)
    return !!p && PERFILES.some(([sitio, ruta]) => sitio.test(p.hostname) && ruta.test(p.pathname))
  }
  // Donde los vídeos pasan de uno en uno sin fin. La dirección cambia con cada uno, pero la página es la misma.
  const FEEDS = [
    [/(^|\.)instagram\.com$/, /^\/reels(?:\/[\w-]+)?\/?$/],
    [/(^|\.)facebook\.com$/, /^\/reel(?:\/\d+)?\/?$/],
    [/(^|\.)youtube\.com$/, /^\/shorts(?:\/[\w-]+)?\/?$/],
    [/(^|\.)tiktok\.com$/, /^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?|foryou|following|friends)?\/?$/],
  ]
  function esFeed(u) {
    const p = url(u)
    return !!p && FEEDS.some(([sitio, ruta]) => sitio.test(p.hostname) && ruta.test(p.pathname))
  }
  /** Cuenta que publica, según la dirección de su perfil o de una publicación suya; '' si no lo dice. */
  function autorDe(u) {
    const p = url(u), [a = '', b = '', c] = p ? p.pathname.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x) } catch { return x } }) : []
    if (!p || !PERFILES.some(([sitio]) => sitio.test(p.hostname))) return ''
    if (a[0] === '@') return a.slice(1)
    if (/(^|\.)youtube\.com$/.test(p.hostname)) return ['c', 'user'].includes(a) ? b : ''
    if (a === 'profile.php') return ''
    return esPerfil(u) || (c && esPerfil(`${p.origin}/${a}/`) && /^(p|reel|tv|status|videos|posts|photos)$/.test(b)) ? a : ''
  }

  /** El autor como una sola carpeta válida; igual que nombre_carpeta en motor.py, para que fotos y vídeos caigan juntos. */
  function carpetaAutor(nombre) {
    const limpio = String(nombre || '').replace(/[<>:"/\\|?*\x00-\x1f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '_').slice(0, 60).replace(/^[. ]+|[. ]+$/g, '')
    return /^(CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(\..*)?$/i.test(limpio) ? `_${limpio}` : limpio
  }

  /** Perfil abierto, sea cual sea su pestaña: { clave, nombre, url }. */
  function perfilDe(u) {
    if (!esPerfil(u)) return null
    const p = url(u), s = p.pathname.split('/').filter(Boolean), ruta = s.slice(0, ['channel', 'c', 'user'].includes(s[0]) && /youtube\.com$/.test(p.hostname) ? 2 : 1)
    if (!ruta.length || ruta[0] === 'profile.php') return null
    return { clave: `perfil-${p.hostname.replace(/^(www|m|mobile|[a-z]{2})\./, '')}/${ruta.join('/').toLowerCase()}`, nombre: ruta.at(-1).replace(/^@/, ''), url: `${p.origin}/${ruta.join('/')}` }
  }
  /** Una visita dura mientras no pase media hora sin mirar el perfil: hasta entonces lo nuevo sigue siendo nuevo. */
  function visitar(p, posts, ahora) {
    const otra = ahora - p.tocado > 18e5
    const vistos = otra ? [...new Set([...p.vistos, ...p.viendo])].slice(-3000) : p.vistos
    return { ...p, desde: otra ? p.tocado : p.desde, tocado: ahora, vistos, viendo: [...new Set([...(otra ? [] : p.viendo), ...posts])].slice(-3000) }
  }
  /** Lo publicado desde la visita anterior. Sin fecha, cuenta lo que sale antes que lo ya visto.
   *  shortcut: sin fechas, una publicación fijada arriba tapa las nuevas; afinar si alguna red deja de dar fechas. */
  function nuevas(items, p) {
    const vistos = new Set(p.vistos), primero = Math.min(...items.filter((i) => vistos.has(i.post)).map((i) => i.n ?? Infinity))
    return items.filter((i) => i.post && !vistos.has(i.post) && (i.fecha ? i.fecha > p.desde - 864e5 : i.n < primero)) // un día de margen: hay webs que solo dicen «hace 2 días»
  }

  /** Etiquetas escritas a mano: sin #, sin repetidas y con tope. */
  function etiquetas(lista) {
    const salida = new Map()
    for (const e of lista) {
      const t = String(e ?? '').replace(/[,\s]+/g, ' ').trim().replace(/^#+/, '').normalize('NFC').slice(0, 40).trim()
      if (t && !salida.has(t.toLowerCase())) salida.set(t.toLowerCase(), t)
    }
    return [...salida.values()].slice(0, 20)
  }

  const CIFRAS_DE = ['vistas', 'likes', 'comentarios', 'compartidos', 'guardados', 'destaca']
  /** Autor, cifras y fecha de un medio, para guardarlos con él. */
  function resultados(i) {
    const o = {}
    for (const [k, v] of [...CIFRAS_DE.map((k) => [k, i?.[k]]), ['publicado', i?.fecha]]) if (Number.isFinite(v) && v > 0) o[k] = v
    if (i?.autor && typeof i.autor === 'string') o.autor = i.autor.slice(0, 100)
    return o
  }

  /** Ajuste de los iconos sobre la página; lo que falte o no valga, como de fábrica. */
  function ajusteIconos(a) {
    return { donde: ['siempre', 'perfiles', 'nunca'].includes(a?.donde) ? a.donde : 'perfiles', guardar: a?.guardar !== false, transcribir: a?.transcribir !== false, descargar: a?.descargar !== false, documentos: a?.documentos !== false }
  }

  /** Candidato más grande de un srcset, según el algoritmo de HTML: la URL va hasta el primer espacio
   *  (puede llevar comas dentro) y el descriptor hasta la coma, con o sin espacio detrás. */
  function mejorSrcset(srcset) {
    const s = String(srcset || '')
    let i = 0, mejor = '', max = -1
    while (i < s.length) {
      while (i < s.length && /[\s,]/.test(s[i])) i++
      let j = i
      while (j < s.length && !/\s/.test(s[j])) j++
      let u = s.slice(i, j), d = ''
      i = j
      if (u.endsWith(',')) u = u.replace(/,+$/, '')
      else { const k = s.indexOf(',', i); d = s.slice(i, k < 0 ? s.length : k).trim(); i = k < 0 ? s.length : k + 1 }
      const n = parseFloat(d) || 1
      if (u && n > max) { max = n; mejor = u }
    }
    return mejor
  }

  function tipoDe(u, etiqueta) {
    if (/\.gif([?#]|$)/i.test(u) || /\/tweet_video\//.test(u)) return 'gif'
    if (etiqueta === 'video' || /\.(mp4|webm|mov|m4v|ogv)([?#]|$)/i.test(u)) return 'video'
    return 'imagen'
  }

  /** URL hacia la red interna (router, localhost, metadatos de nube…) que no es la propia página: no se pide nunca. */
  function esRedLocal(u, hostPagina) {
    const p = url(u)
    if (!p || !/^https?:$/.test(p.protocol) || p.hostname === hostPagina) return false
    const h = p.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase()
    if (h.includes(':')) return /^(::1?|::ffff:.*|f[cd].*|fe[89ab].*)$/.test(h) // IPv6: bucle, mapeadas a IPv4, ULA, enlace local
    const ip = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/) // URL ya normaliza 0x7f.1 y similares a cuatro decimales
    if (ip) {
      const [a, b] = [Number(ip[1]), Number(ip[2])]
      return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)
    }
    return !h.includes('.') || /(^|\.)(localhost|internal|local|lan|home\.arpa)$/.test(h)
  }

  // Servidores que guardan el original en la misma ruta: lo que va detrás de ? solo pide una copia reducida.
  const SIN_CONSULTA = /^(cdn\.cosmos\.so|images\.unsplash\.com|images\.pexels\.com|cdn\.dribbble\.com|i\d\.wp\.com)$/
  const TAMANO = /^(w|h|width|height|q|quality|fit|crop|format|fm|auto|dpr|resize|size|rect|max-?w(idth)?|max-?h(eight)?)$/i
  const FIRMADA = /[?&](s|sig|signature|token|hmac|hash|oh|expires|policy|key-pair-id|x-amz-[\w-]+)=/i

  /** Direcciones de la misma imagen, de la mejor a la que ya se ve. Las primeras son una deducción:
   *  quien descarga prueba en orden, y la última (la de la página) siempre existe. */
  function originales(u, nivel = 0) {
    const p = url(u)
    if (!p || !/^https?:$/.test(p.protocol)) return [u]
    const h = p.hostname, ruta = p.pathname, salida = []
    const poner = (x) => {
      const y = url(x)?.href
      // Una deducción nunca lleva a la red interna si la imagen de partida no estaba ya ahí.
      if (y && y !== u && /^https?:/.test(y) && !salida.includes(y) && !esRedLocal(y, h)) salida.push(y)
    }
    const cambiar = (de, a, servidor = h) => { if (de.test(ruta)) { const n = new URL(p); n.hostname = servidor; n.pathname = ruta.replace(de, a); n.search = ''; poner(n.href) } }
    // Redimensionadores que llevan dentro la dirección de verdad (Next.js, Cloudflare).
    const dentro = (ruta.endsWith('/_next/image') && p.searchParams.get('url')) || (p.pathname + p.search).match(/\/cdn-cgi\/image\/[^/]+\/(.+)$/)?.[1]
    if (dentro && nivel < 2) {
      let real = ''
      try { real = new URL(/^(https?:|\/)/.test(dentro) ? dentro : `/${dentro}`, p).href } catch {}
      if (real) originales(real, nivel + 1).forEach(poner)
    } else if (h === 'pbs.twimg.com') {
      if (ruta.startsWith('/media/') && p.searchParams.has('name')) { const n = new URL(p); n.searchParams.set('name', 'orig'); poner(n.href) }
    } else if (SIN_CONSULTA.test(h)) {
      if (p.search) poner(p.origin + ruta)
    } else if (h === 'i.pinimg.com') {
      if (!ruta.startsWith('/originals/')) {
        cambiar(/^\/[^/]+\//, '/originals/')
        cambiar(/^\/[^/]+\/(.+)\.jpg$/, '/originals/$1.png') // el original puede ser PNG aunque la copia sea JPG
      }
    } else if (h === 'upload.wikimedia.org' || h === 'thumb.wikimedia.org') cambiar(/\/thumb(\/.+)\/[^/]+$/, '$1', 'upload.wikimedia.org')
    else if (h === 'preview.redd.it') poner(`https://i.redd.it/${ruta.split('/').pop().replace(/^.*-v0-/, '')}`)
    else if (h === 'i.ytimg.com') cambiar(/^\/vi(_webp)?\/([\w-]+)\/(?!maxres)[\w]+\.\w+$/, '/vi/$2/maxresdefault.jpg')
    else if (/(^|\.)(googleusercontent|ggpht)\.com$/.test(h)) cambiar(/=[swh]\d[\w-]*$/, '=s0')
    else if (h === 'mir-s3-cdn-cf.behance.net') cambiar(/^\/project_modules\/(?!source\/)[^/]+\//, '/project_modules/source/')
    else if (/^cdn[ab]\.artstation\.com$/.test(h)) for (const t of ['4k', 'large']) cambiar(/\/(smaller_square|small|medium|large)\//, `/${t}/`)
    else if (/(^|\.)apple\.com$/.test(h)) cambiar(/_(large|medium|small|largetall|mediumtall|smalltall)(\.\w+)$/, '_$1_2x$2') // la misma, a doble densidad
    else if (h === 'res.cloudinary.com') cambiar(/\/upload\/(?:[a-z]{1,3}_[^/]+\/)+/, '/upload/')
    else {
      if (/^\/s\/files\/|^\/cdn\/shop\//.test(ruta)) cambiar(/_(\d+x\d*|x\d+|pico|icon|thumb|small|compact|medium|large|grande)(_crop_\w+)?(@\dx)?(?=\.\w+$)/, '') // Shopify
      if (/\/wp-content\/uploads\//.test(ruta)) cambiar(/-\d{2,4}x\d{2,4}(?=\.\w+$)/, '')
      if (p.search && !FIRMADA.test(p.search)) {
        const n = new URL(p)
        for (const k of [...n.searchParams.keys()]) if (TAMANO.test(k)) n.searchParams.delete(k)
        if (n.search !== p.search) poner(n.href)
      }
    }
    return [...salida, u]
  }
  const original = (u) => originales(u)[0]

  /** Formato por la extensión o el tipo MIME, con un solo nombre por formato (jpeg = jpg). '' si no se sabe. */
  function formato(u, mime = '') {
    const de = String(mime).match(/^(?:image|video|audio)\/(?:x-)?([\w]+)/i)?.[1] || /^data:image\/(\w+)/i.exec(u)?.[1] ||
      url(u)?.pathname.match(/\.(jpe?g|png|gif|webp|avif|bmp|svg|mp4|webm|mov|m4v|ogv)$/i)?.[1] || ''
    const f = { jpeg: 'jpg', pjpeg: 'jpg', quicktime: 'mov', mpeg: 'mp3' }[de.toLowerCase()] || de.toLowerCase() ||
      (url(u)?.hostname === 'pbs.twimg.com' ? url(u).searchParams.get('format') : '') || ''
    return /^(jpg|png|gif|webp|avif|bmp|svg|mp4|webm|mov|m4v|ogv|mp3|ogg|wav)$/.test(f) ? f : ''
  }

  /** La primera dirección que existe de verdad, con su tipo y su peso. null si no responde ninguna. */
  async function disponible(candidatos) {
    const casa = url(candidatos.at(-1))?.hostname
    for (const u of candidatos) {
      for (const method of ['HEAD', 'GET']) {
        try {
          const r = await fetch(u, { method, credentials: 'include', signal: AbortSignal.timeout(9000) })
          await r.body?.cancel()
          const mime = r.headers.get('content-type') || ''
          if (r.ok && /^(image|video|audio)\/|octet-stream/i.test(mime) && !esRedLocal(r.url, casa)) return { url: u, mime, peso: Number(r.headers.get('content-length')) || 0 }
          if (![403, 405, 501].includes(r.status)) break // solo se repite con GET si el servidor rechaza HEAD
        } catch { break }
      }
    }
    return null
  }

  /** Ancho y alto de una imagen leyendo solo su cabecera (JPEG, PNG, GIF o WebP). null si no llega a verse. */
  function medidas(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength), letras = (n, k) => String.fromCharCode(...b.subarray(n, n + k))
    try {
      if (v.getUint32(0) === 0x89504e47) return { ancho: v.getUint32(16), alto: v.getUint32(20) }
      if (letras(0, 3) === 'GIF') return { ancho: v.getUint16(6, true), alto: v.getUint16(8, true) }
      if (letras(0, 4) === 'RIFF' && letras(8, 4) === 'WEBP') {
        const t = letras(12, 4)
        if (t === 'VP8X') return { ancho: 1 + (v.getUint32(24, true) & 0xffffff), alto: 1 + (v.getUint32(27, true) & 0xffffff) }
        if (t === 'VP8L') { const n = v.getUint32(21, true); return { ancho: 1 + (n & 0x3fff), alto: 1 + ((n >>> 14) & 0x3fff) } }
        if (t === 'VP8 ') return { ancho: v.getUint16(26, true) & 0x3fff, alto: v.getUint16(28, true) & 0x3fff }
      }
      if (v.getUint16(0) === 0xffd8) for (let n = 2; n < b.length;) {
        const marca = v.getUint16(n)
        if (marca >= 0xffc0 && marca <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marca)) return { ancho: v.getUint16(n + 7), alto: v.getUint16(n + 5) }
        n += 2 + v.getUint16(n + 2)
      }
    } catch {}
    return null
  }
  /** El original que hay detrás de una copia: { url, mime, peso, ancho, alto }. Baja como mucho sus primeros 64 KB. */
  async function mirarOriginal(candidatos) {
    const casa = url(candidatos.at(-1))?.hostname
    for (const u of candidatos) {
      const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 9000)
      try {
        const r = await fetch(u, { credentials: 'include', signal: corte.signal, headers: { Range: 'bytes=0-65535' } }), mime = r.headers.get('content-type') || ''
        if (!r.ok || !/^image\//i.test(mime) || esRedLocal(r.url, casa)) continue
        const lector = r.body.getReader(), trozos = []
        for (let n = 0; n < 65536;) { const { done, value } = await lector.read(); if (done) break; trozos.push(value); n += value.length }
        return { url: u, mime, peso: Number(r.headers.get('content-range')?.split('/')[1]) || (r.status === 200 && Number(r.headers.get('content-length'))) || 0, ...medidas(new Uint8Array(await new Blob(trozos).arrayBuffer())) }
      } catch {} finally { clearTimeout(reloj); corte.abort() }
    }
    return null
  }

  /** Vídeo de YouTube del que es una miniatura: su clave va en la dirección. '' si no lo es. */
  function videoDeMiniatura(u) {
    const p = url(u), id = /(^|\.)(ytimg|youtube)\.com$/.test(p?.hostname || '') && p.pathname.match(/^\/vi(?:_webp)?\/([\w-]{11})\//)?.[1]
    return id ? `https://www.youtube.com/watch?v=${id}` : ''
  }

  /** Publicación de una red a la que lleva un enlace: su clave une cada miniatura con sus cifras. */
  function publicacion(u) {
    const pl = plataforma(u)
    if (!pl) return null
    const p = url(pl.url)
    const id = p.searchParams.get('v') || p.pathname.match(/\/(?:p|reels?|tv|video|videos|photo|status|shorts|live|embed|comments|pin|post)\/(?:[^/]*\/(?=\d+\/?$))?([\w-]+)/)?.[1] || p.pathname.match(/\/([\w-]+)\/?$/)?.[1]
    if (!id) return null
    return { id: `${pl.nombre}:${id}`, url: pl.url, video: ['YouTube', 'Vimeo', 'Twitch', 'Dailymotion'].includes(pl.nombre) || /\/(reels?|tv|video|videos)\//.test(p.pathname) }
  }

  /** Dirección de un vídeo del que solo se sabe su clave («Instagram:Cx1abc»); '' si no basta. */
  function direccion(id, autor) {
    const [red, clave] = id.split(':')
    return { Instagram: `https://www.instagram.com/reel/${clave}/`, Facebook: `https://www.facebook.com/reel/${clave}/`, YouTube: `https://www.youtube.com/shorts/${clave}`, TikTok: autor ? `https://www.tiktok.com/@${autor}/video/${clave}` : '' }[red] || ''
  }
  /** Instagram, Threads, TikTok y X llevan la fecha dentro del número de la publicación: sirve cuando la web no la da. */
  function fechaDeId(id = '') {
    const [red, clave] = id.split(':')
    if (!clave) return 0
    try {
      const ms = red === 'Instagram' || red === 'Threads' ? (numeroDe(clave) >> 23n) + 1314220021721n : red === 'TikTok' ? (BigInt(clave) >> 32n) * 1000n : red === 'X' ? (BigInt(clave) >> 22n) + 1288834974657n : 0n
      return ms > 1262304000000n && ms < Date.now() + 864e5 ? Number(ms) : 0 // desde 2010
    } catch { return 0 }
  }

  /** Con qué se reconoce un medio en otra visita. Las direcciones de las redes caducan: ahí vale la publicación. '' si no hay con qué. */
  function huella(i) {
    const post = i.post || (i.stream && publicacion(i.pagina)?.id)
    if (post && (i.tipo === 'video' || i.nombre)) return [post, i.tipo, i.parte].filter(Boolean).join(' ')
    return /^https?:/.test(i.url) ? i.url : ''
  }

  /** «1,2 M», «3.4K», «12 mil», «1.234.567» → número. */
  function numero(t) {
    const m = String(t ?? '').trim().match(/^(\d[\d.,\u00a0\u202f ]*)\s*(k|mil|m|mill\w*|b|bn)?(?![a-z])/i)
    if (!m) return 0
    let n = m[1].replace(/[\s\u00a0\u202f]/g, '').replace(/[.,]$/, '')
    const sufijo = (m[2] || '').toLowerCase()
    // Con sufijo, el separador es decimal; sin él, separa miles.
    n = sufijo && !/[.,]\d{3}$/.test(n) ? n.replace(',', '.') : n.replace(/[.,]/g, '')
    return Math.round(parseFloat(n) * ({ k: 1e3, mil: 1e3, b: 1e9, bn: 1e9 }[sufijo] || (sufijo ? 1e6 : 1))) || 0
  }

  /** «44:18» o «1:02:03» → segundos; 0 si no es una duración. */
  const segundos = (t) => (/^(\d{1,2}:)?\d{1,2}:\d{2}$/.test(String(t).trim()) ? String(t).trim().split(':').reduce((s, x) => s * 60 + Number(x), 0) : 0)
  /** Duración dentro de [más de, hasta], en segundos enteros: un reel de 15,1 s es de 15. */
  const dura = (i, [de, a]) => i.duracion > 0 && Math.round(i.duracion) > de && Math.round(i.duracion) <= a

  const N = '(\\d[\\d.,\\u00a0\\u202f]*(?:\\s?(?:k|mil|mill\\w*|m|b|bn)(?![a-z]))?)'
  const TEXTOS = {
    vistas: new RegExp(`${N}\\s*(?:de\\s+)?(?:views?|vistas|visualizaciones|reproducciones|plays)`, 'i'),
    likes: new RegExp(`${N}\\s*(?:likes?|me gusta|upvotes|votos)`, 'i'),
    comentarios: new RegExp(`${N}\\s*(?:comments?|comentarios)`, 'i'),
  }
  const PASO = { s: 1e3, mi: 6e4, h: 36e5, d: 864e5, w: 6048e5, mo: 2592e6, y: 31536e6 }
  const HACE = [
    [/(\d+)\s*(second|minute|hour|day|week|month|year)s?\s+ago/i, (t) => ({ second: 's', minute: 'mi', hour: 'h', day: 'd', week: 'w', month: 'mo', year: 'y' })[t.toLowerCase()]],
    [/hace\s+(\d+)\s*(segundo|minuto|hora|día|dia|semana|mes|año)/i, (t) => ({ segundo: 's', minuto: 'mi', hora: 'h', día: 'd', dia: 'd', semana: 'w', mes: 'mo', año: 'y' })[t.toLowerCase()]],
  ]
  /** Cifras y fecha escritas en una tarjeta («1,2 M de visualizaciones · hace 3 días»). La fecha relativa es aproximada. */
  function leerMetricas(texto, ahora = Date.now()) {
    const r = {}
    for (const [k, re] of Object.entries(TEXTOS)) { const n = numero(texto.match(re)?.[1]); if (n) r[k] = n }
    for (const [re, paso] of HACE) { const m = texto.match(re); if (m) { r.fecha = ahora - m[1] * PASO[paso(m[2])]; break } }
    return r
  }

  const ORDENES = {
    vistas: (i) => i.vistas, likes: (i) => i.likes, comentarios: (i) => i.comentarios, compartidos: (i) => i.compartidos, guardados: (i) => i.guardados,
    recientes: (i) => i.fecha, antiguos: (i) => i.fecha && -i.fecha, tamano: (i) => i.ancho * i.alto, destacados: (i) => i.destaca,
    largos: (i) => i.duracion, cortos: (i) => i.duracion && -i.duracion,
  }
  /** Cuántas veces supera cada publicación la mediana de las cargadas: lo que funcionó por encima de lo normal. */
  function destacar(items) {
    const cifra = (i) => i.vistas || i.likes || 0
    const xs = [...new Map(items.filter((i) => i.post && cifra(i)).map((i) => [i.post, cifra(i)])).values()].sort((a, b) => a - b)
    if (xs.length < 4) return items
    const mitad = xs.length >> 1, mediana = xs.length % 2 ? xs[mitad] : (xs[mitad - 1] + xs[mitad]) / 2
    return items.map((i) => (i.post && cifra(i) ? { ...i, destaca: cifra(i) / mediana } : i))
  }
  /** Lo que no trae ese dato va al final, en el orden de la página. */
  function clasificar(items, orden) {
    const de = ORDENES[orden]
    if (!de) return items
    const v = new Map(items.map((i) => [i, de(i) || -Infinity]))
    return [...items].sort((a, b) => (v.get(b) === v.get(a) ? 0 : v.get(b) - v.get(a)))
  }

  /** Vídeo que no es un archivo (blob de MSE o lista HLS/DASH): solo lo baja entero el motor. */
  function esStreaming(u) {
    return !/^https?:/.test(u) || /\.(m3u8|mpd)([?#]|$)/i.test(u)
  }

  // El código de Instagram es el número de la publicación en base 64. En cuentas privadas trae una clave detrás: cuentan los 11 primeros.
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  const numeroDe = (codigo) => [...codigo.slice(0, 11)].reduce((n, c) => n * 64n + BigInt(ABC.indexOf(c)), 0n)
  /** Código y número interno de una publicación de Instagram. */
  function instagram(u) {
    if (plataforma(u)?.nombre !== 'Instagram') return null
    const codigo = url(u).pathname.match(/\/(?:p|reels?|tv)\/([\w-]+)/)[1]
    return { codigo, id: String(numeroDe(codigo)) }
  }

  /** Cada vídeo o foto de una publicación en su mayor tamaño (varios si es un carrusel). */
  function mediosInstagram(datos) {
    const post = datos?.items?.[0]
    return (post?.carousel_media || [post]).map((m) => {
      const tipo = m?.video_versions?.length ? 'video' : 'imagen'
      const mayor = [...((tipo === 'video' ? m.video_versions : m?.image_versions2?.candidates) || [])].sort((a, b) => b.width - a.width)[0]
      return { tipo, url: mayor?.url }
    }).filter((m) => url(m.url)?.protocol === 'https:')
  }
  const videosInstagram = (datos) => mediosInstagram(datos).filter((m) => m.tipo === 'video').map((m) => m.url)

  /** Los enlaces de un texto pegado, uno por publicación: el mismo reel en /p/ y en /reels/ cuenta una vez. */
  function enlaces(texto) {
    const vistos = new Map()
    for (const t of String(texto).match(/https?:\/\/[^\s<>"'«»]+/gi) || []) {
      const u = url(t.replace(/[.,;:!?)\]}]+$/, ''))
      if (!u || esRedLocal(u.href)) continue
      const clave = publicacion(u.href)?.id || u.href
      if (!vistos.has(clave)) vistos.set(clave, u.href)
    }
    return [...vistos.values()]
  }

  function miniaturaYouTube(u) {
    if (plataforma(u)?.nombre !== 'YouTube') return ''
    const p = url(u)
    const id = p.searchParams.get('v') || p.pathname.split('/').filter(Boolean).pop()
    return /^[\w-]{6,}$/.test(id) ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : ''
  }

  /** Lo abierto primero, luego lo visible, más cerca del centro y más grande; sin URLs repetidas. */
  function ordenar(items) {
    const vistos = new Set()
    return [...items]
      .sort((a, b) => (b.foco - a.foco) || (b.visible - a.visible) || (a.dist - b.dist) || (b.area - a.area))
      .filter((i) => !vistos.has(i.url) && vistos.add(i.url))
  }

  /** Chrome rechaza los nombres que Windows se reserva (CON, NUL…), también con extensión. */
  const sinReservar = (n) => n.replace(/^(con|prn|aux|nul|com\d|lpt\d)(?=\.|$)/i, '_$1')
  function nombreArchivo(u, tipo, n, mime = '') {
    const propio = /^data:image\/(jpeg|png|gif|webp|avif|bmp)[;,]/i.exec(u)?.[1]?.toLowerCase()
    if (propio) return 'serapeo-' + n + '.' + (propio === 'jpeg' ? 'jpg' : propio)
    let base = (url(u)?.pathname || '').split('/').filter(Boolean).pop() || ''
    try { base = decodeURIComponent(base) } catch { base = base.replace(/%/g, '_') }
    base = sinReservar(base.replace(/[\\/:*?"<>|%\s\u0000-\u001f\u007f\p{Cf}]+/gu, '_').replace(/\.{2,}/g, '.').replace(/^\.+/, '').slice(-120))
    if (!base) base = `serapeo-${n}`
    // Lo que dice el servidor manda sobre la dirección: cdn.x/foto puede ser PNG y cdn.x/a.jpg, un WebP.
    const real = formato('', mime)
    if (real) return `${base.replace(/\.(jpe?g|png|gif|webp|avif|bmp|svg|mp4|webm|mov|m4v|ogv)$/i, '')}.${real}`
    // La página decide la URL: solo se respeta una extensión de medio, nunca .exe/.bat/.hta…
    return /\.(jpe?g|png|gif|webp|avif|bmp|svg|mp4|webm|mov|m4v|ogv|mp3|m4a|wav|ogg|opus|flac|aac|aiff)$/i.test(base) ? base : `${base}.${EXT[tipo] || 'bin'}`
  }

  /** Nombre de archivo válido en Windows, macOS y Linux. */
  const limpio = (t) => sinReservar(String(t ?? '').normalize('NFC').replace(/\p{Cf}+/gu, '').replace(/[\\/:*?"<>|~%\u0000-\u001f\u007f]+/g, '-').replace(/\s+/g, ' ').replace(/-{2,}/g, '-').slice(0, 100).replace(/^[-. ]+|[-. ]+$/g, ''))
  /** Cómo se llama lo que sale de una página: por su dirección o, si se pide, por el título de la ventana. */
  function nombrePagina(pagina, titulo, modo) {
    const p = url(pagina)
    let ruta = p ? p.pathname + p.search : ''
    try { ruta = decodeURIComponent(ruta) } catch {}
    return (modo === 'titulo' && limpio(String(titulo || '').replace(/^\(\d+\+?\)\s*/, ''))) || limpio(p && p.hostname.replace(/^www\./, '') + ruta) || 'pagina'
  }
  const slug = (t) => limpio(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '')

  /** Páginas que forman un sitio: la de partida y las que cuelgan de ella, antes las del menú que las del texto y las cortas que las hondas.
   *  enlaces: [{ url, zona }], zona 0 = menú a la vista, 1 = contenido, 2 = menú plegado, 3 = pie. */
  function secciones(base, enlaces, tope) {
    const b = url(base)
    if (!b) return []
    const limpia = (u) => { u.hash = ''; u.search = ''; u.pathname = u.pathname.replace(/\/index\.\w+$/, '/'); return u.href.replace(/\/$/, '').replace('//www.', '//') }
    const raiz = b.pathname.replace(/[^/]*$/, ''), casa = b.hostname.replace(/^www\./, '')
    const salida = new Map([[limpia(new URL(b)), b.href]])
    // Una portada de otro país o idioma (/co/, /es-mx/) va al final: es la misma página traducida.
    const orden = ({ url: u, zona }) => { const r = url(u)?.pathname || ''; return (/^\/[a-z]{2}([-_][a-z]{2})?\/?$/i.test(r) ? 4 : zona) * 100 + Math.min(99, r.split('/').filter(Boolean).length) }
    for (const e of [...enlaces].sort((x, y) => orden(x) - orden(y))) {
      const u = url(e.url)
      if (!u || !/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, '') !== casa || !u.pathname.startsWith(raiz)) continue
      // Ni archivos ni nada que cierre la sesión, compre o entre en una cuenta.
      if (/\.(?!html?$|php$|aspx?$)\w{2,5}$/i.test(u.pathname) || /(^|\/|[-_])(search|(do)?(log|sign)[-_]?(in|out|off|up)|(cerrar|iniciar)[-_]?sesi(o|%C3%B3)n|salir|abmelden|d(e|%C3%A9)connexion|account|cart|carrito|bag|checkout|(buy|comprar)([-_]?(now|ahora))?\/?$|remove|destroy|delete|unsubscribe)(\/|$|[-_.])/i.test(u.pathname)) continue
      const href = u.href.replace(/[?#].*$/, ''), clave = limpia(u)
      if (!salida.has(clave)) salida.set(clave, href)
    }
    return [...salida.values()].slice(0, tope)
  }

  /** Animaciones hechas con fotogramas numerados. Devuelve cada una entera: la web puede haber cargado solo una parte. */
  function secuencias(urls) {
    const grupos = new Map()
    for (const u of new Set(urls)) {
      const m = /^([^?#]*\/[^/?#]*?)(\d+)(\D*?\.(?:jpe?g|png|webp|avif)(?:[?#].*)?)$/i.exec(u)
      if (m && m[2].length < 7) { const k = `${m[1]}*${m[3]}`; grupos.set(k, [...(grupos.get(k) || []), m]) }
    }
    const salida = []
    for (const ms of grupos.values()) {
      const ns = ms.map((m) => Number(m[2])), min = Math.min(...ns), max = Math.max(...ns), largo = ms.some((m) => m[2][0] === '0' && m[2].length > 1) ? ms[0][2].length : 0
      if (ms.length < 10 || max - min + 1 > ms.length * 5) continue
      const tiene = new Set(ms.map((m) => m[0])), todas = Array.from({ length: max - min + 1 }, (_, k) => ms[0][1] + String(min + k).padStart(largo, '0') + ms[0][3])
      const nombre = slug(url(ms[0][0]).pathname.split('/').slice(-3).join(' ').replace(/\d*\.\w+$/, '')) || 'secuencia'
      salida.push({ nombre, urls: todas, cargadas: todas.filter((u) => tiene.has(u)).length })
    }
    return salida
  }

  /** La caja a tapa casi toda la caja b (la portada que Instagram o YouTube ponen encima del vídeo). */
  function cubre(a, b) {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
    return w > 0 && h > 0 && w * h >= 0.8 * b.width * b.height
  }

  return { tienda: TIENDA, plataforma, vetada, motivo, seguirAdultos, paginaAdulta, get sinAdultos() { return sinAdultos }, esPerfil, esFeed, direccion, fechaDeId, segundos, dura, perfilDe, visitar, nuevas, autorDe, carpetaAutor, etiquetas, resultados, ajusteIconos, publicacion, huella, mejorSrcset, original, originales, disponible, medidas, mirarOriginal, formato, numero, leerMetricas, destacar, clasificar, tipoDe, esRedLocal, esStreaming, instagram, mediosInstagram, videosInstagram, enlaces, miniaturaYouTube, videoDeMiniatura, ordenar, nombreArchivo, nombrePagina, limpio, slug, secciones, secuencias, cubre }
})()
if (typeof module !== 'undefined') module.exports = MEDIOS
