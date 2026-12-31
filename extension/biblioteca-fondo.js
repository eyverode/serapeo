const CLAVE_RECURSO = 'recurso-'
const MENU_TEXTO = 'serapeo-guardar-texto'
const URL_BIBLIOTECA = chrome.runtime.getURL('biblioteca.html')
const URL_PANEL = chrome.runtime.getURL('panel.html')
const AVISO_MOTOR = MEDIOS.tienda ? 'Hace falta el motor de vídeo, un programa aparte: está en eyver.top/p/serapeo.' : 'Falta actualizar el motor: sigue el paso de la pestaña que se ha abierto y repite.'

async function carpetas() {
  return chrome.storage.local.get({ carpetas: ['General'], activa: 'General' })
}

function nombreCarpeta(valor) {
  const nombre = String(valor || '').trim().normalize('NFC')
  if (!nombre || nombre.length > 60 || /^[.]|[.]$|[<>:"/\\|?*\u0000-\u001f]/.test(nombre) ||
      /^(CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i.test(nombre)) {
    throw new Error('Elige un nombre de carpeta válido (hasta 60 caracteres).')
  }
  return nombre
}

const ajustesLeidos = MEDIOS.seguirAdultos()
let conexion, siguienteTrabajo = 1
const esperando = new Map()

function enviarTrabajo(sesion, id, cliente) {
  const nuevo = ['subtitulos', 'listar-subtitulos'].includes(cliente.pedido.modo)
  if (sesion.version >= (cliente.pedido.modo === 'vista-directa' ? 5 : cliente.pedido.modo === 'vista-video' ? 4 : nuevo ? 3 : 2)) sesion.puerto.postMessage({ id, ...cliente.pedido })
  else {
    esperando.delete(id)
    cliente.reject(new Error(AVISO_MOTOR))
  }
}

function dejarMotorEnEspera(sesion) {
  clearTimeout(sesion.inactividad)
  if (!esperando.size) {
    sesion.inactividad = setTimeout(() => {
      if (conexion !== sesion || esperando.size) return
      conexion = null
      sesion.puerto.disconnect()
    }, 60000)
  }
}

function trabajoNativo(pedido) {
  if (MEDIOS.vetada(pedido.url)) return Promise.reject(new Error(`${MEDIOS.motivo(pedido.url)}.`))
  pedido = { ...pedido, sinAdultos: MEDIOS.sinAdultos }
  if (!conexion) {
    const puerto = chrome.runtime.connectNative(MOTOR.HOST)
    const sesion = conexion = { puerto, version: null }
    puerto.onDisconnect.addListener(() => {
      const motivo = chrome.runtime.lastError?.message
      if (conexion !== sesion) return
      // mirar una miniatura no abre pestañas: solo lo que se pidió con un clic
      if (MOTOR.falta(motivo) && !MEDIOS.tienda && [...esperando.values()].some((c) => !c.pedido.callado)) MOTOR.abrir()
      clearTimeout(sesion.inactividad)
      conexion = null
      for (const cliente of esperando.values()) cliente.reject(new Error(AVISO_MOTOR))
      esperando.clear()
    })
    puerto.onMessage.addListener((m) => {
      if (conexion !== sesion) return
      if (m.id === 0) {
        sesion.version = Number(m.version) || 0
        for (const [id, cliente] of esperando) enviarTrabajo(sesion, id, cliente)
      } else if (m.estado !== 'progreso') {
        const cliente = esperando.get(m.id)
        if (cliente) {
          esperando.delete(m.id)
          if (m.estado === 'listo') {
            cliente.resolve(m.preview ?? m.pistas ?? m.archivos?.map((archivo, i) =>
              m.extractos ? { archivo, extracto: m.extractos[i], gancho: m.ganchos?.[i] || '' } : archivo))
          } else cliente.reject(new Error(m.error || AVISO_MOTOR))
        }
      }
      dejarMotorEnEspera(sesion)
    })
    puerto.postMessage({ id: 0, capacidad: true })
  }
  const sesion = conexion
  clearTimeout(sesion.inactividad)
  return new Promise((resolve, reject) => {
    const id = siguienteTrabajo++
    const cliente = { pedido, resolve, reject }
    esperando.set(id, cliente)
    if (sesion.version !== null) enviarTrabajo(sesion, id, cliente)
    dejarMotorEnEspera(sesion)
  })
}

let colaBiblioteca = Promise.resolve()
function enBiblioteca(tarea) {
  const operacion = colaBiblioteca.then(tarea)
  colaBiblioteca = operacion.catch(() => {})
  return operacion
}

function anotar(datos, vista) {
  return enBiblioteca(async () => {
    const opciones = await carpetas()
    const carpeta = opciones.carpetas.includes(datos.carpeta) ? datos.carpeta : opciones.activa
    const clave = CLAVE_RECURSO + crypto.randomUUID()
    if (vista) await datosDeVista('readwrite', (almacen) => almacen.put(vista, clave))
    try {
      await chrome.storage.local.set({ [clave]: { ...datos, carpeta, fecha: Date.now(), ...(vista && { vistaLocal: true }) } })
    } catch (error) {
      if (vista) await datosDeVista('readwrite', (almacen) => almacen.delete(clave)).catch(() => {})
      throw error
    }
  })
}

async function quitarRecursos(recursos) {
  const claves = recursos.map(([clave]) => clave)
  await chrome.storage.local.remove(claves)
  if (recursos.some(([, r]) => r.vistaLocal)) {
    await datosDeVista('readwrite', (almacen) => claves.forEach((clave) => almacen.delete(clave)))
  }
}

async function copiarVista(url, tipo) {
  if (!url) return
  const limite = tipo === 'image' ? 12 * 1024 ** 2 : 32 * 1024 ** 2
  try {
    const r = await fetch(url, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(12000) })
    const mime = r.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    if (r.status !== 200 || !r.body || !(mime?.startsWith(tipo + '/') || mime === 'application/octet-stream') ||
        Number(r.headers.get('content-length')) > limite) {
      await r.body?.cancel()
      return
    }
    const lector = r.body.getReader()
    const partes = []
    let peso = 0
    while (true) {
      const { done, value } = await lector.read()
      if (done) return peso ? new Blob(partes, { type: mime === 'application/octet-stream' ? '' : mime }) : undefined
      peso += value.byteLength
      if (peso > limite) {
        await lector.cancel()
        return
      }
      partes.push(value)
    }
  } catch {}
}

function imagenSegura(valor, pagina) {
  return urlWeb(valor, pagina) || (typeof valor === 'string' && valor.length <= 2e6 &&
    /^data:image\/(?:jpeg|png|gif|webp|avif|bmp)[;,]/i.test(valor) ? valor : '')
}

/** Lo ya descargado, para que el panel lo marque. Escribe solo el fondo, en fila: así no se pisan dos lotes. */
function anotarBajados(huellas) {
  const nuevas = huellas.filter((h) => typeof h === 'string' && h && h.length <= 8300)
  if (!nuevas.length) return
  return enBiblioteca(async () => {
    const { bajados = [] } = await chrome.storage.local.get('bajados')
    await chrome.storage.local.set({ bajados: [...new Set([...bajados, ...nuevas])].slice(-10000) })
  })
}

async function guardarArchivos(archivos, datos) {
  for (const resultado of archivos) {
    const archivo = resultado.archivo ?? resultado
    await anotar({ ...datos, archivo, extracto: resultado.extracto, ...(resultado.gancho && { gancho: resultado.gancho }), nombre: archivo.split(/[\\/]/).pop() })
  }
}

async function descargarDirecto(url, filename) {
  return chrome.downloads.download({ url, filename, conflictAction: 'uniquify' })
}

const calladas = new Set() // descargas de un lote de Guardados: no abren una carpeta cada una
chrome.downloads.onChanged.addListener(async ({ id, state }) => {
  if (state?.current !== 'complete' || calladas.delete(id)) return
  const [descarga] = await chrome.downloads.search({ id })
  if (descarga?.byExtensionId === chrome.runtime.id && /[/\\](Serapeo|Copal)[/\\]/.test(descarga.filename)) {
    chrome.downloads.show(id)
  }
})

function urlWeb(valor, pagina) {
  if (typeof valor !== 'string' || valor.length > 8192) return ''
  try {
    const u = new URL(valor)
    if (/^https?:$/.test(u.protocol) && !u.username && !u.password && !MEDIOS.vetada(u.href) && !MEDIOS.esRedLocal(u.href, pagina.hostname)) return u.href
  } catch {}
  return ''
}

async function accionMedio(m, sender) {
  if (!sender.tab || !/^https?:/.test(sender.url || '') ||
      !['guardar', 'transcribir', 'descargar', 'audio', 'subtitulos', 'listar-subtitulos'].includes(m.accion) ||
      !['imagen', 'gif', 'video', 'audio'].includes(m.tipo)) throw new Error('Recurso no válido.')
  const pagina = new URL(sender.url), prohibida = [sender.url, sender.tab.url].find((u) => MEDIOS.vetada(u))
  if (prohibida) throw new Error(`${MEDIOS.motivo(prohibida)}.`)
  const reproducible = ['audio', 'video'].includes(m.tipo)
  if (!reproducible && ['audio', 'transcribir'].includes(m.accion)) throw new Error('Este recurso no tiene audio.')
  let directo = reproducible ? urlWeb(m.url, pagina) : imagenSegura(m.url, pagina)
  const visto = directo
  let mime = ''
  if (!reproducible && /^https?:/.test(directo)) {
    const mejor = await MEDIOS.disponible(MEDIOS.originales(directo))
    if (mejor) ({ url: directo, mime } = mejor)
  }
  const publicacion = reproducible && MEDIOS.plataforma(urlWeb(m.publicacion, pagina))?.url
  const plataformaYoutube = [publicacion, directo, pagina.href]
    .map((u) => MEDIOS.plataforma(u)).find((p) => p?.nombre === 'YouTube')
  if (m.accion === 'listar-subtitulos') {
    if (!reproducible || !plataformaYoutube) throw new Error('No se encontró un vídeo de YouTube.')
    return { pistas: await trabajoNativo({ url: plataformaYoutube.url, modo: m.accion }) }
  }
  const stream = reproducible && (!directo || MEDIOS.esStreaming(directo))
  const url = stream ? publicacion || directo || pagina.href : directo
  if (!url) throw new Error('El sitio no ofrece un archivo descargable.')
  const opciones = await carpetas()
  const carpeta = opciones.carpetas.includes(m.carpeta) ? m.carpeta : opciones.activa
  const coleccion = m.accion === 'transcribir' || m.accion === 'subtitulos'
  const fuente = publicacion || pagina.origin + pagina.pathname
  const tituloMedio = typeof m.titulo === 'string' ? m.titulo.trim().slice(0, 160) : ''
  const titulo = tituloMedio || sender.tab.title?.slice(0, 180) || pagina.hostname
  const huella = MEDIOS.huella({ post: publicacion && MEDIOS.publicacion(publicacion)?.id, tipo: m.tipo, url: MEDIOS.original(visto || url) })
  const datos = { carpeta, titulo, fuente, tipo: m.tipo, huella }
  if (m.accion === 'subtitulos') {
    if (!reproducible || !plataformaYoutube) throw new Error('No se encontró un vídeo de YouTube.')
    const archivos = await trabajoNativo({
      url: plataformaYoutube.url, modo: m.accion, carpeta, idioma: m.idioma, formato: m.formato, abrir: true,
    })
    await guardarArchivos(archivos, { ...datos, fuente: plataformaYoutube.url, tipo: 'texto' })
    return { texto: 'Subtítulos guardados en ' + carpeta + '.' }
  }
  const porAutor = m.accion === 'descargar' && (await chrome.storage.local.get('porAutor')).porAutor !== false
  const autor = porAutor ? MEDIOS.carpetaAutor(MEDIOS.autorDe(pagina.href) || m.resultados?.autor || MEDIOS.autorDe(m.publicacion)) : ''
  if (!stream && m.accion === 'descargar') {
    const destino = 'Serapeo/' + pagina.hostname.replace(/^www\./, '') + (autor && '/' + autor)
    await descargarDirecto(url, destino + '/' + MEDIOS.nombreArchivo(url, m.tipo, Date.now(), mime))
    await anotarBajados([huella])
    return { texto: 'Descarga iniciada.' }
  }

  let origen = url
  const ig = stream && MEDIOS.instagram(url)
  let tituloPublicacion = ''
  if (ig && /(^|\.)instagram\.com$/.test(pagina.hostname)) {
    try {
      const [r] = await chrome.scripting.executeScript({
        target: { tabId: sender.tab.id, frameIds: [sender.frameId] },
        func: async (id) => {
          const resp = await fetch('/api/v1/media/' + id + '/info/', {
            headers: { 'X-IG-App-ID': '936619743392459' }, signal: AbortSignal.timeout(15000),
          })
          return resp.ok ? resp.json() : null
        },
        args: [ig.id],
      })
      origen = urlWeb(MEDIOS.videosInstagram(r.result)[0], pagina) || origen
      tituloPublicacion = r.result?.items?.[0]?.caption?.text?.split(/\r?\n/, 1)[0].trim().slice(0, 160) ||
        tituloMedio || 'Reel ' + ig.codigo
    } catch {}
  }
  const clave = 'listas-' + sender.tab.id
  const listas = stream && !directo && origen === url && (!publicacion || publicacion === MEDIOS.plataforma(pagina.href)?.url)
    ? (await chrome.storage.session.get(clave))[clave] || [] : []
  if (m.accion === 'guardar') {
    const preview = reproducible ? imagenSegura(m.preview, pagina) || MEDIOS.miniaturaYouTube(publicacion) : directo
    const video = m.tipo === 'video'
    const reproducir = reproducible && (!stream || origen !== url) ? origen : ''
    const inline = video && typeof m.url === 'string' && m.url.length <= 2e6 && /^data:video\/(mp4|webm|ogg);base64,/i.test(m.url)
    const [portada, copia] = await Promise.all([
      copiarVista(preview, 'image').then((v) => v || (reproducible || visto === preview ? undefined : copiarVista(visto, 'image'))), // el original puede pasar del límite
      copiarVista(inline ? m.url : reproducir, m.tipo),
    ])
    let media = copia
    if (video && !media && (stream || reproducir)) {
      try {
        const clip = await trabajoNativo({ url: origen, pagina: pagina.href, modo: 'vista-video',
          manifiestos: listas.filter((l) => l.marco === sender.frameId).map((l) => urlWeb(l.url, pagina)).filter(Boolean) })
        if (typeof clip === 'string' && /^data:video\/mp4;base64,/.test(clip)) media = await (await fetch(clip)).blob()
      } catch {}
    }
    const nombre = publicacion ? tituloMedio || 'Reel ' + new URL(publicacion).pathname.split('/').filter(Boolean).at(-1)
      : tituloMedio || (directo && !directo.startsWith('data:') ? MEDIOS.nombreArchivo(directo, m.tipo, 1) : titulo)
    await anotar({
      ...datos, nombre, marcador: true, preview: (portada || preview.startsWith('data:')) ? '' : preview,
      recurso: urlWeb(url, pagina), reproducir: reproducir || '', ...MEDIOS.resultados({ ...m.resultados, fecha: m.resultados?.publicado }),
    }, portada || media ? { portada, media } : undefined)
    return { texto: 'Guardado en ' + carpeta + (video && !media && !reproducir ? '. La vista de video no está disponible.' : '.') }
  }
  const pedir = (enlace) => trabajoNativo({
    url: enlace, pagina: pagina.href, titulo, sitio: pagina.hostname.replace(/^www\./, ''),
    manifiestos: listas.filter((l) => l.marco === sender.frameId).map((l) => urlWeb(l.url, pagina)).filter(Boolean),
    modo: m.accion, abrir: true, porAutor, autor, calidad: 'max', detallada: m.detallada === true, titulo_publicacion: tituloPublicacion, ...(coleccion ? { carpeta } : {}),
  })
  // El motor llega a 1080p; el MP4 que da la sesión de Instagram suele quedarse en 720p y vale si el motor no puede.
  const archivos = m.accion === 'descargar' && origen !== url ? await pedir(url).catch(() => pedir(origen)) : await pedir(origen)
  if (coleccion) await guardarArchivos(archivos, { ...datos, tipo: 'texto' })
  if (m.accion === 'descargar') await anotarBajados([huella])
  return { texto: coleccion ? 'Guardado en ' + carpeta + '.' : 'Descarga terminada.' }
}

/** El botón de una página de documento. La página solo dice el formato: el documento se deduce de la dirección de su pestaña. */
async function bajarDocumento({ ext }, sender) {
  const d = sender.tab && sender.frameId === 0 && DOCUMENTOS.deEnlace(sender.tab.url || sender.url)
  if (!d) throw new Error('Aquí no hay un documento que descargar.')
  if (d.modo) {
    await chrome.storage.session.set({ documentoPedido: { tab: sender.tab.id, clave: d.clave, ext: d.formatos.some(([x]) => x === ext) ? ext : '', cuando: Date.now() } })
    return { texto: `Armando el ${(ext || 'pdf').toUpperCase()} en el panel de Serapeo.` }
  }
  const [suya, direcciones] = d.formatos.find(([x]) => x === ext) || d.formatos[0], pagina = new URL(sender.tab.url || sender.url)
  const r = await DOCUMENTOS.comprobar(direcciones, (u) => MEDIOS.esRedLocal(u, pagina.hostname))
  const titulo = String(sender.tab.title || '').replace(/ [-–] [^-–]*Google[^-–]*$/, '')
  await descargarDirecto(r.url, `Serapeo/${pagina.hostname.replace(/^www\./, '')}/${DOCUMENTOS.nombreFinal(r.nombre || d.nombre || titulo, r.mime, r.nombre ? '' : suya, MEDIOS.limpio)}`)
  return { texto: 'Descarga iniciada.' }
}

/** Un archivo elegido en el panel: queda en la carpeta con su portada y se baja cuando se pida. */
async function guardarElegido({ medio, pagina, titulo, carpeta }) {
  const sitio = new URL(pagina)
  if (!/^https?:$/.test(sitio.protocol) || !['imagen', 'gif', 'video', 'documento'].includes(medio?.tipo)) throw new Error('Recurso no válido.')
  const esVideo = medio.tipo === 'video'
  let url = esVideo ? urlWeb(medio.stream ? medio.pagina : medio.url, sitio) : imagenSegura(medio.url, sitio), mime = ''
  if (!url) throw new Error('El sitio no ofrece un archivo descargable.')
  const esDoc = medio.tipo === 'documento'
  if (esDoc) {
    url = urlWeb(medio.url, sitio)
    return anotar({ carpeta, titulo, nombre: medio.nombre || medio.sitio || titulo, tipo: 'documento', marcador: true, medio: url, huella: MEDIOS.huella(medio), recurso: url,
      respaldos: (medio.respaldos || []).filter((u) => urlWeb(u, sitio)).slice(0, 5), ext: DOCUMENTOS.extension(`x.${medio.ext}`), fuente: urlWeb(medio.de, sitio) || sitio.origin + sitio.pathname, preview: '' })
  }
  if (!esVideo && /^https?:/.test(url)) {
    const mejor = await MEDIOS.disponible([url, ...(medio.respaldos || []).filter((u) => urlWeb(u, sitio))])
    if (mejor) ({ url, mime } = mejor)
  }
  const preview = imagenSegura(esVideo || medio.poster ? medio.poster : url, sitio)
  const portada = await copiarVista(preview, 'image') || await copiarVista(imagenSegura(medio.vista, sitio), 'image') // el original puede pasar del límite
  const nombre = medio.nombre || (!medio.stream ? MEDIOS.nombreArchivo(url, medio.tipo, Date.now(), mime)
    : url !== pagina && MEDIOS.publicacion(url)?.id.replace(':', ' ') || titulo || sitio.hostname)
  await anotar({
    carpeta, titulo, nombre, tipo: medio.tipo, marcador: true, medio: urlWeb(medio.url, sitio), huella: MEDIOS.huella(medio), recurso: urlWeb(url, sitio),
    fuente: urlWeb(medio.publicacion, sitio) || (medio.stream ? url : sitio.origin + sitio.pathname),
    preview: portada || preview.startsWith('data:') ? '' : preview,
    ...MEDIOS.resultados({ ...medio, autor: medio.autor || MEDIOS.autorDe(medio.publicacion || medio.pagina) }),
  }, portada && { portada })
}

/** Baja un guardado a la carpeta de su categoría: el archivo con Chrome y lo que sea una publicación, con el motor. */
async function bajarGuardado({ clave, lote }) {
  const r = String(clave).startsWith(CLAVE_RECURSO) && (await chrome.storage.local.get(clave))[clave]
  if (!r?.marcador || r.tipo === 'texto') throw new Error('Esa entrada no tiene archivo que bajar.')
  if (r.tipo === 'documento') {
    const d = await DOCUMENTOS.comprobar([r.recurso, ...(r.respaldos || [])], (u) => MEDIOS.esRedLocal(u))
    const id = await descargarDirecto(d.url, `Serapeo/Biblioteca/${r.carpeta}/${DOCUMENTOS.nombreFinal(d.nombre || r.nombre, d.mime, d.nombre ? '' : r.ext, MEDIOS.limpio)}`)
    if (lote) calladas.add(id)
    await anotarBajados([r.huella])
    return cambiarRecurso(clave, { id, archivo: '' })
  }
  const publicacion = MEDIOS.plataforma(r.fuente)?.url
  const directo = /^https?:/.test(r.recurso) && !MEDIOS.plataforma(r.recurso) && !MEDIOS.esStreaming(r.recurso) && await MEDIOS.disponible([r.recurso])
  let cambios
  if (directo) {
    const nombre = MEDIOS.nombreArchivo('https://serapeo/' + encodeURIComponent(r.nombre), r.tipo, 1, directo.mime)
    const id = await descargarDirecto(directo.url, `Serapeo/Biblioteca/${r.carpeta}/${nombre}`)
    if (lote) calladas.add(id)
    cambios = { id, archivo: '' }
  } else if (['video', 'audio'].includes(r.tipo) && (publicacion || r.recurso)) {
    const [archivo] = await trabajoNativo({ url: publicacion || r.recurso, pagina: r.fuente, titulo: r.nombre, carpeta: r.carpeta, manifiestos: [], varios: !!publicacion, abrir: !lote })
    cambios = { archivo }
  } else throw new Error('El enlace del sitio ha caducado.')
  await anotarBajados([r.huella])
  await cambiarRecurso(clave, cambios)
}
const cambiarRecurso = (clave, cambios) => enBiblioteca(async () => {
  const ahora = (await chrome.storage.local.get(clave))[clave] // pudo moverse o quitarse mientras tanto
  if (ahora) await chrome.storage.local.set({ [clave]: { ...ahora, ...cambios } })
})

/** Dirección con la que se ve un vídeo guardado del que no hay copia. */
async function verGuardado({ clave, modo }) {
  const r = String(clave).startsWith(CLAVE_RECURSO) && (await chrome.storage.local.get(clave))[clave]
  const url = r?.marcador && r.tipo === 'video' && (MEDIOS.plataforma(r.fuente)?.url || r.recurso)
  if (!url || !['vista-directa', 'vista-video'].includes(modo)) throw new Error('Esa entrada no tiene vídeo que ver.')
  return trabajoNativo({ url, pagina: r.fuente, modo, callado: true })
}

/** Lo que se dice en un vídeo guardado, dentro de su propia entrada: así se busca y se compara con sus cifras. */
async function transcribirGuardado({ clave }) {
  const r = String(clave).startsWith(CLAVE_RECURSO) && (await chrome.storage.local.get(clave))[clave]
  const url = r?.marcador && ['video', 'audio'].includes(r.tipo) && (MEDIOS.plataforma(r.fuente)?.url || r.recurso)
  if (!url) throw new Error('Esa entrada no tiene audio que transcribir.')
  const [{ extracto, gancho }] = await trabajoNativo({ url, pagina: r.fuente, titulo: r.nombre, titulo_publicacion: r.nombre, carpeta: r.carpeta, manifiestos: [], modo: 'transcribir', detallada: true, abrir: false })
  await cambiarRecurso(clave, { extracto, gancho })
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => chrome.contextMenus.create({
    id: MENU_TEXTO, title: 'Guardar selección en Serapeo', contexts: ['selection'],
    documentUrlPatterns: ['http://*/*', 'https://*/*'],
  }))
})
async function guardarSeleccion(info, tab) {
  if (info.menuItemId !== MENU_TEXTO || !info.selectionText?.trim()) return
  try {
    const { activa: carpeta } = await carpetas()
    const texto = info.selectionText.trim()
    const fuente = new URL(info.frameUrl || info.pageUrl)
    await anotar({
      carpeta, nombre: tab?.title || fuente.hostname, fuente: fuente.origin + fuente.pathname,
      tipo: 'texto', marcador: true, extracto: texto,
    })
  } catch (error) {
    await chrome.tabs.create({ url: URL_BIBLIOTECA + '?error=' + encodeURIComponent(error.message) })
  }
}
chrome.contextMenus.onClicked.addListener(guardarSeleccion)

async function gestionarBiblioteca(m, sender) {
  await ajustesLeidos
  if (m.serapeo === 'carpetas') return carpetas()
  if (m.serapeo === 'medio') return accionMedio(m, sender)
  if (m.serapeo === 'documento') return bajarDocumento(m, sender)
  const desde = sender.url?.split('?')[0]
  if (desde !== URL_BIBLIOTECA && !(desde === URL_PANEL && ['crear', 'guardar-elegido', 'anotar-bajados'].includes(m.serapeo))) throw new Error('Acción no disponible aquí.')
  if (m.serapeo === 'guardar-elegido') { await guardarElegido(m); return {} }
  if (m.serapeo === 'anotar-bajados') { await anotarBajados(m.huellas); return {} }
  if (m.serapeo === 'transcribir') { await transcribirGuardado(m); return {} }
  if (m.serapeo === 'ver') return { preview: await verGuardado(m) }
  if (m.serapeo === 'bajar') { await bajarGuardado(m); return {} }
  if (m.serapeo === 'importar') {
    const { clave, nombre, tipo, formato, bytes, extracto, carpeta } = m
    if (!/^recurso-[0-9a-f-]{36}$/.test(clave) || typeof nombre !== 'string' || nombre.length > 255 ||
        !['imagen', 'gif', 'video', 'audio', 'texto', 'archivo'].includes(tipo)) throw new Error('Archivo no válido.')
    await enBiblioteca(async () => {
      const opciones = await carpetas()
      if (!opciones.carpetas.includes(carpeta)) throw new Error('La carpeta de destino ya no existe.')
      await chrome.storage.local.set({
        [clave]: { nombre, tipo, formato, bytes, extracto, carpeta, fecha: Date.now(), vistaLocal: true, importado: true },
      })
    })
    return {}
  }
  if (m.serapeo === 'mostrar') {
    const recurso = (await chrome.storage.local.get(m.clave))[m.clave]
    if (!m.clave.startsWith(CLAVE_RECURSO) || !recurso?.archivo) throw new Error('Archivo no disponible.')
    await trabajoNativo({ revelar: recurso.archivo })
    return {}
  }
  return enBiblioteca(async () => {
    const opciones = await carpetas()
    if (m.serapeo === 'crear') {
      const nombre = nombreCarpeta(m.nombre)
      if (opciones.carpetas.some((c) => c.toLowerCase() === nombre.toLowerCase())) throw new Error('Esa carpeta ya existe.')
      await chrome.storage.local.set({ carpetas: [...opciones.carpetas, nombre], activa: nombre })
    } else if (m.serapeo === 'activar' && opciones.carpetas.includes(m.nombre)) {
      await chrome.storage.local.set({ activa: m.nombre })
    } else if (m.serapeo === 'restaurar') {
      // Las carpetas de la copia que falten; un nombre que no valga se salta.
      const todas = [...opciones.carpetas]
      for (const c of m.carpetas) try { const n = nombreCarpeta(c); if (!todas.some((t) => t.toLowerCase() === n.toLowerCase())) todas.push(n) } catch {}
      const { bajados = [] } = await chrome.storage.local.get('bajados')
      const antes = m.bajados.filter((h) => typeof h === 'string' && h && h.length <= 8300)
      await chrome.storage.local.set({ carpetas: todas, bajados: [...new Set([...antes, ...bajados])].slice(-10000) })
    } else if (['mover', 'eliminar', 'etiquetar'].includes(m.serapeo)) {
      if (!Array.isArray(m.claves) || m.claves.some((clave) => typeof clave !== 'string' || !clave.startsWith(CLAVE_RECURSO))) {
        throw new Error('Selección no válida.')
      }
      const recursos = Object.entries(await chrome.storage.local.get(m.claves))
      if (m.serapeo === 'eliminar') {
        await quitarRecursos(recursos)
      } else if (m.serapeo === 'etiquetar') {
        await chrome.storage.local.set(Object.fromEntries(recursos.map(([clave, r]) => [clave, {
          ...r, etiquetas: MEDIOS.etiquetas([...(m.sumar ? r.etiquetas || [] : []), ...m.etiquetas]), ...(typeof m.nota === 'string' && { nota: m.nota.trim().slice(0, 2000) }),
        }])))
      } else {
        if (!opciones.carpetas.includes(m.nombre)) throw new Error('La carpeta de destino ya no existe.')
        await chrome.storage.local.set(Object.fromEntries(recursos.map(([clave, r]) => [clave, { ...r, carpeta: m.nombre }])))
      }
    } else if (m.serapeo === 'eliminar-carpeta' && opciones.carpetas.includes(m.nombre)) {
      const restantes = opciones.carpetas.filter((nombre) => nombre !== m.nombre)
      if (m.destino && !restantes.includes(m.destino)) throw new Error('La carpeta de destino ya no existe.')
      if (!restantes.length) restantes.push('General')
      const activa = restantes.includes(opciones.activa) ? opciones.activa : m.destino || restantes[0]
      const recursos = Object.entries(await chrome.storage.local.get()).filter(([clave, r]) => clave.startsWith(CLAVE_RECURSO) && r.carpeta === m.nombre)
      if (!m.destino) await quitarRecursos(recursos)
      const cambios = m.destino ? Object.fromEntries(recursos.map(([clave, r]) => [clave, { ...r, carpeta: m.destino }])) : {}
      await chrome.storage.local.set({ ...cambios, carpetas: restantes, activa })
    }
    return {}
  })
}

chrome.runtime.onMessage.addListener((m, sender, responder) => {
  if (!m?.serapeo) return
  gestionarBiblioteca(m, sender).then(responder, (e) => responder({ error: e.message }))
  return true
})
