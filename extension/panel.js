const M = MEDIOS
const $ = (s) => document.querySelector(s)
const ETIQUETA = { imagen: 'Imagen', gif: 'GIF', video: 'Vídeo', documento: 'Documento' }
// ?tab=<id> fija la pestaña (pruebas); en el panel lateral se sigue a la pestaña activa.
const FIJA = Number(new URLSearchParams(location.search).get('tab')) || null
let datos = null, filtro = 'pantalla', previo = 'todo', orden = 'pagina', dias = 0, calidad = localStorage.calidad || 'max', entrega = localStorage.entrega || 'zip', tocado = false, ultimo = 0, espera = null, tope = 240
// Hasta la 1.0 se bajaba a 1080p de fábrica: esa elección no la hizo nadie, así que pasa una vez a Máxima.
if (!localStorage.maxima) { localStorage.maxima = 1; if (calidad === '1080') { calidad = 'max'; delete localStorage.calidad } }
let tramo = null // duración: [más de, hasta] en segundos
let umbral = null, perfil = null, soloNuevas = false // umbral: { vistas } o { veces } lo normal en esa cuenta
const formatos = new Set() // vacío = todos
const elegidos = new Set()

const estado = (t) => { $('#estado').textContent = t; return t }
const enPantalla = (i) => i.foco || i.visible
// Lo que el servidor contestó de cada dirección sin extensión: { url, mime, peso }, o null si no responde.
const conocidos = new Map()
const formatoDe = (i) => (i.tipo === 'documento' ? i.ext || DOCUMENTOS.extension(nombreDe(i, 1)) || (conocidos.has(i.url) ? 'otro' : '') : i.stream ? 'mp4' : M.formato(i.url, conocidos.get(i.url)?.mime) || (conocidos.has(i.url) ? 'otro' : ''))
/** Todo lo que cumple el filtro y la fecha, sin mirar aún el formato. */
function candidatos() {
  if (filtro === 'elegidos') return datos.items.filter((i) => elegidos.has(i.url))
  const limite = dias && Date.now() - dias * 864e5
  return datos.items.filter((i) => (filtro === 'todo' || (filtro === 'pantalla' ? enPantalla(i) : i.tipo === filtro)) &&
    (!i.portada || filtro === 'imagen' || formatos.size) && (!limite || i.fecha >= limite) &&
    (!tramo || M.dura(i, tramo)) && (!umbral || (umbral.veces ? i.destaca >= umbral.veces : i.vistas >= umbral.vistas)) && (!soloNuevas || perfil?.nuevas.has(i.post)))
}
function visibles() {
  const lista = candidatos().filter((i) => filtro === 'elegidos' || !formatos.size || formatos.has(formatoDe(i)))
  if (orden !== 'pagina') return M.clasificar(lista, orden)
  return filtro === 'pantalla' ? lista : [...lista].sort((a, b) => (b.foco - a.foco) || ((a.n || 1e9) - (b.n || 1e9)))
}

async function pestana() {
  if (FIJA) return chrome.tabs.get(FIJA)
  const [t] = await chrome.tabs.query({ active: true, lastFocusedWindow: true })
  return t
}

function vacio(texto) {
  datos = null
  bajarYa(null)
  document.body.classList.remove('solo-documento')
  for (const s of ['#documento', '#abierto', '#motor', '#sec-foco', '#sec-resto', '#btn-inicio']) $(s).hidden = true
  $('#cuenta').textContent = '0 en la página'
  $('#vacio-txt').textContent = texto
  $('#vacio').hidden = false
  contar()
}

/** Lee lo que hay en la pestaña. Se repite al cambiar de pestaña, de URL o al volver al panel. */
function escanear(ya) {
  clearTimeout(espera)
  espera = setTimeout(leer, ya ? 0 : 250)
}

let turno = 0
async function leer() {
  ultimo = Date.now()
  const mio = ++turno // al cambiar rápido de pestaña, solo vale la última lectura
  const tab = await pestana().catch(() => null)
  if (!tab?.id) return vacio('No hay ninguna pestaña activa.')
  await ajustesLeidos
  if (M.vetada(tab.url)) return vacio(`${M.motivo(tab.url)}.`)
  let nuevo
  try {
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['medios.js', 'documentos.js', 'cifras.js', 'cosecha.js', 'recolector.js'] })
    nuevo = r.result
  } catch {
    if (mio === turno) vacio('Chrome no deja leer esta página (ajustes, tienda, PDF o pestaña nueva).')
    return
  }
  if (mio !== turno) return
  if (M.sinAdultos && nuevo.adulta) return vacio('Los sitios +18 están bloqueados en Ajustes.')
  nuevo.items = nuevo.items.filter((i) => !M.vetada(i.url))
  const clave = `listas-${tab.id}`, claveArchivos = `archivos-${tab.id}`, notas = await chrome.storage.session.get([clave, claveArchivos])
  // Nada hacia la red interna: ni siquiera si lo pidió la propia página.
  const permitidas = (k) => (notas[k] || []).filter((l) => !M.esRedLocal(l.url, nuevo.host) && !M.vetada(l.url))
  nuevo.listas = permitidas(clave)
  if (mio !== turno) return
  nuevo.clave = clave
  const p = await leerPerfil(nuevo).catch(() => null)
  if (mio !== turno) return
  perfil = p
  // Reproductor que no está a la vista del recolector (iframe de otra web): su lista de vídeo lo delata.
  if (nuevo.listas.length && !nuevo.enlace && !nuevo.items.some((i) => i.stream)) {
    nuevo.items.unshift({ stream: true, tipo: 'video', url: nuevo.pagina, pagina: nuevo.pagina, foco: false, visible: true, ancho: 0, alto: 0 })
  }
  // Y un archivo de vídeo que suena ahí dentro, también. Lo pide como lo pidió su web.
  const vistos = new Set(nuevo.items.flatMap((i) => [i.url, i.vista, i.de, ...(i.respaldos || [])])), hayVideo = nuevo.items.some((i) => i.tipo === 'video')
  for (const a of permitidas(claveArchivos)) {
    if (!vistos.has(a.url)) nuevo.items.push({ tipo: 'video', url: a.url, respaldos: [], referer: a.de, foco: false, visible: a.marco !== 0 || !hayVideo, ancho: 0, alto: 0 })
  }
  const otraPagina = !datos || datos.lugar !== nuevo.lugar // en un feed la dirección cambia con cada vídeo
  datos = nuevo
  if (otraPagina || !tocado) {
    tocado = false
    elegidos.clear()
    if (otraPagina) { tope = 240; soloNuevas = false }
    // Lo abierto llega elegido: es lo que casi siempre se quiere bajar.
    datos.items.filter((i) => i.foco).slice(0, 20).forEach((i) => elegidos.add(i.url))
  } else for (const u of [...elegidos]) if (!datos.items.some((i) => i.url === u)) elegidos.delete(u)

  // Un reproductor de verdad; las miniaturas de vídeos de una rejilla (con «de») no son «lo abierto».
  const stream = datos.items.find((i) => i.stream && i.foco && !i.de) || datos.items.find((i) => i.stream && !i.de)
  const enlace = datos.enlace || (stream && { nombre: datos.host, url: stream.pagina })
  pintarDocumento()
  $('#motor').hidden = !enlace || !!datos.documento
  if (enlace && !datos.documento) {
    $('#motor-titulo').textContent = `Vídeo abierto · ${enlace.nombre}`
    $('#motor-url').textContent = enlace.url
    const abierto = stream?.pagina === enlace.url ? stream : { stream: true, tipo: 'video', url: enlace.url, pagina: enlace.url }
    $('#motor-btn').onclick = () => bajar([abierto], false)
    $('#audio-btn').hidden = !!stream?.mudo
    $('#audio-btn').onclick = () => bajar([abierto], true)
    adelantar(abierto)
    bajarYa(abierto)
  } else bajarYa(null)
  pintar()
  if (datos.recorriendo) setTimeout(leer, 1200)
  else identificar()
}

/** El perfil abierto y, si se sigue, lo publicado desde la visita anterior. */
async function leerPerfil({ pagina, items }) {
  const p = M.perfilDe(pagina)
  if (!p) return null
  const antes = (await chrome.storage.local.get(p.clave))[p.clave]
  if (!antes) return { ...p, nuevas: new Set() }
  const posts = [...new Set(items.map((i) => i.post).filter(Boolean))], ahora = Date.now(), visita = M.visitar(antes, posts, ahora)
  // La página se relee cada pocos segundos: solo se escribe si hay algo que anotar.
  if (ahora - antes.tocado > 6e4 || visita.viendo.length !== antes.viendo.length) await chrome.storage.local.set({ [p.clave]: visita })
  return { ...p, sigo: visita, nuevas: new Set(M.nuevas(items, visita).map((i) => i.post)) }
}
function pintarPerfil() {
  $('#perfil').hidden = !perfil
  if (!perfil) return
  const { sigo, nuevas: { size: n } } = perfil
  if (!n) soloNuevas = false
  $('#perfil-txt').textContent = perfil.nombre + (sigo ? ` · ${n ? `${n} ${n === 1 ? 'nueva' : 'nuevas'}` : 'nada nuevo'} desde el ${dia.format(sigo.desde)}` : '')
  $('#btn-seguir').textContent = sigo ? 'Siguiendo' : 'Seguir'
  $('#btn-seguir').title = sigo ? 'Dejar de seguir este perfil' : 'Al volver, verás qué se ha publicado desde hoy'
  $('#btn-seguir').setAttribute('aria-pressed', !!sigo)
  $('#btn-nuevas').hidden = !n
  $('#btn-nuevas').setAttribute('aria-pressed', soloNuevas)
}
$('#btn-nuevas').onclick = () => { soloNuevas = !soloNuevas; filtrar(soloNuevas ? 'todo' : filtro) }
$('#btn-seguir').onclick = async () => {
  const { clave, nombre, url, sigo } = perfil, ahora = Date.now()
  if (sigo) await chrome.storage.local.remove(clave)
  else {
    const posts = [...new Set(datos.items.map((i) => i.post).filter(Boolean))]
    await chrome.storage.local.set({ [clave]: { nombre, url, desde: ahora, tocado: ahora, vistos: posts, viendo: posts } })
  }
  escanear(true)
}

const duracion = (s) => (s = Math.round(s), `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`)

/** Una respuesta del motor, fuera de las descargas. No abre su instalación si falta. */
const preguntar = (m) => new Promise((bien, mal) => {
  const id = primerId++
  const oir = (r) => {
    if (r.caido === undefined && (r.id !== id || r.estado === 'progreso')) return
    oyentes.delete(oir)
    r.estado === 'listo' ? bien(r) : mal(new Error(r.error || 'sin motor'))
  }
  oyentes.add(oir)
  try { conectar().postMessage({ id, ...m }) } catch (e) { oyentes.delete(oir); mal(e) }
})
// Un motor anterior no conoce estos modos y descargaría el vídeo: antes se le pregunta la versión.
const VISTA_DESDE = { 'vista-directa': 5, 'vista-video': 4 }

/** De dónde sale el vídeo de una miniatura, de lo más directo a lo más lento. Vacío si no lleva a ninguno. */
function fuentesDe(i) {
  const esVideo = i.tipo === 'video', lleva = i.stream ? i.pagina : esVideo ? '' : M.videoDeMiniatura(i.url) || (i.duracion || M.publicacion(i.lleva)?.video ? i.lleva : '') // la portada de un vídeo
  if ((!esVideo && !lleva) || M.vetada(lleva || i.url)) return []
  const p = { ...pedido(i), url: lleva || i.url }, host = datos.host
  const delMotor = (modo) => VISOR.recordar(modo + p.url, async () => {
    if ((await preguntar({ capacidad: true })).version < VISTA_DESDE[modo]) throw new Error('motor antiguo')
    const { preview } = await preguntar({ ...p, modo })
    return M.esRedLocal(preview, host) ? '' : preview
  })
  // En Instagram, con la sesión de la propia pestaña.
  const sesion = lleva && enInstagram() && M.instagram(lleva) && VISOR.recordar(`sesion${lleva}`, async () => (await conSesion([lleva])).get(lleva)?.find((m) => m.tipo === 'video')?.url || '')
  return [!lleva && i.url, lleva && delMotor('vista-directa'), sesion, delMotor('vista-video')].filter(Boolean)
}
const enGrande = (i) => ({
  imagen: i.tipo === 'video' ? i.poster : i.vista || i.url, original: i.tipo === 'video' ? '' : i.url, fuentes: fuentesDe(i), ancho: i.ancho, alto: i.alto,
  texto: [i.duracion && duracion(i.duracion), i.ancho && i.alto && !i.stream && !(i.tipo !== 'video' && i.duracion) && `${i.ancho}×${i.alto}`].filter(Boolean).join(' · '),
  falla: i.tipo === 'video' ? 'Este sitio no deja ver el vídeo aquí.' : '',
})

/** Miniatura de la tarjeta. Con auto, un vídeo se reproduce solo. */
function vista(i, auto = false) {
  const caja = document.createElement('div')
  caja.className = 'thumb'
  if (i.tipo === 'documento') {
    const hoja = Object.assign(document.createElement('span'), { className: 'hoja' })
    hoja.append(Object.assign(document.createElement('b'), { textContent: (formatoDe(i) || 'doc').replace('otro', 'doc').toUpperCase() }), Object.assign(document.createElement('span'), { textContent: conocidos.get(i.url)?.nombre || i.nombre || i.sitio }))
    caja.append(hoja)
    return caja
  }
  const esVideo = i.tipo === 'video' || /\.(mp4|webm|mov|m4v|ogv)([?#]|$)/i.test(i.url)
  const sin = () => Object.assign(document.createElement('span'), { className: 'sin', textContent: ETIQUETA[i.tipo] })
  // Lo que se ve va siempre primero; la marca ▶ queda detrás y sobrevive a los cambios.
  const poner = (el) => (caja.firstChild ? caja.firstChild.replaceWith(el) : caja.append(el))
  const conImagen = (src) => {
    if (!src) return poner(sin())
    const img = document.createElement('img')
    img.src = src; img.alt = ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer'
    img.onerror = () => img.replaceWith(sin())
    poner(img)
  }
  if (esVideo && !i.stream) {
    const v = document.createElement('video')
    Object.assign(v, { src: i.url, muted: true, loop: true, playsInline: true, preload: auto || !i.poster ? 'metadata' : 'none', poster: i.poster || '', autoplay: auto })
    v.onerror = () => conImagen(i.poster)
    poner(v)
  } else conImagen(esVideo ? i.poster : i.vista || i.url)
  if (esVideo) {
    const marca = Object.assign(document.createElement('span'), { className: 'play', textContent: `▶\uFE0E${i.duracion ? ` ${duracion(i.duracion)}` : ''}` })
    caja.querySelector('video')?.addEventListener('loadedmetadata', (e) => { if (isFinite(e.target.duration)) marca.textContent = `▶\uFE0E ${duracion(e.target.duration)}` })
    caja.append(marca)
  }
  return caja
}

// Lo que ya se bajó o se guardó en otra visita, por su huella.
let bajados = new Set(), guardados = new Map(), releer = null
const enCarpeta = (i) => guardados.get(M.huella(i)) || guardados.get(i.url)
const hechoDe = (i) => [bajados.has(M.huella(i)) && 'Descargado', enCarpeta(i) && `Guardado en ${enCarpeta(i)}`].filter(Boolean).join(' · ')
async function leerHechos() {
  const todo = await chrome.storage.local.get()
  bajados = new Set(todo.bajados)
  guardados = new Map(Object.entries(todo).filter(([k, r]) => k.startsWith('recurso-') && r.tipo !== 'texto').flatMap(([, r]) => [r.huella, r.medio].filter(Boolean).map((h) => [h, r.carpeta])))
  if (datos) pintar()
}
leerHechos()
chrome.storage.onChanged.addListener((c, zona) => {
  if (zona !== 'local' || !Object.keys(c).some((k) => k === 'bajados' || k.startsWith('recurso-'))) return
  clearTimeout(releer)
  releer = setTimeout(leerHechos, 200)
})
const ICONO_HECHO = { Descargado: 'M12 4v11m-5-5 5 5 5-5M5 20h14', Guardado: 'M7 4h10v16l-5-4-5 4z' }

async function enSuSitio(caja, i) {
  const v = Object.assign(document.createElement('video'), { poster: i.poster || '' })
  await new Promise((r) => setTimeout(r, 600)) // al ir pasando vídeos en un feed, no se piden todos
  const hace = () => caja.isConnected
  if (hace() && await VISOR.reproducir(v, fuentesDe(i), hace) && hace()) caja.firstChild.replaceWith(v)
  else v.removeAttribute('src')
}

/** Cómo se llama en su ficha: lo que dice la página o, si no, su archivo. */
function tituloDe(i) {
  if (i.tipo === 'documento') {
    const n = (conocidos.get(i.url)?.nombre || i.nombre || '').replace(DOCUMENTOS.ARCHIVO, '')
    return i.rotulo || (/\s/.test(n) ? n : n.replace(/[-_+]+/g, ' ').trim()) || i.sitio
  }
  const autor = i.autor || M.autorDe(i.publicacion || i.pagina)
  return i.titulo || (autor && `@${autor}`) || (i.stream || i.url.startsWith('data:') ? ETIQUETA[i.tipo] : M.nombreArchivo(i.url, i.tipo, 1).replace(/\.\w+$/, '').replace(/[_-]+/g, ' ').trim())
}

let ancla = null // desde dónde cuenta Mayús + clic
function tarjeta(i) {
  const t = document.createElement('div')
  t.className = i.tipo === 'documento' ? 'tile doc' : 'tile'
  const nombre = `${ETIQUETA[i.tipo]} ${i.stream ? i.pagina : M.nombreArchivo(i.url, i.tipo, 0)}`
  const directo = i.stream && enInstagram() && M.instagram(i.pagina) // si el motor falta o no puede, lo baja la sesión abierta
  t.title = directo ? `Vídeo de Instagram: ${i.pagina}` : i.stream ? `Al motor: ${i.pagina}` : i.url
  const hecho = hechoDe(i)
  const check = Object.assign(document.createElement('input'), { type: 'checkbox', className: 'check', value: i.url, checked: elegidos.has(i.url), title: 'Elegir. Con Mayús, todo hasta aquí' })
  check.setAttribute('aria-label', `Elegir ${nombre}`)
  check.onclick = (e) => {
    tocado = true
    const checks = [...document.querySelectorAll('#lista .check')], a = checks.findIndex((c) => c.value === ancla), b = checks.indexOf(check)
    for (const c of e.shiftKey && a >= 0 ? checks.slice(Math.min(a, b), Math.max(a, b) + 1) : [check]) {
      c.checked = check.checked
      check.checked ? elegidos.add(c.value) : elegidos.delete(c.value)
    }
    ancla = i.url
    filtro === 'elegidos' ? pintar() : contar()
  }
  const ver = Object.assign(document.createElement('button'), { type: 'button', className: 'ver', title: ['Ver en la página', hecho].filter(Boolean).join(' · ') })
  ver.setAttribute('aria-label', `${hecho && `${hecho}. `}Ver en la página: ${nombre}`)
  ver.onclick = () => irA(i)

  const info = document.createElement('div')
  info.className = 'info'
  const tipo = Object.assign(document.createElement('b'), { textContent: i.stream && !directo ? M.plataforma(i.pagina)?.nombre || 'Vídeo' : ['imagen', 'documento'].includes(i.tipo) ? (formatoDe(i) || 'otro').replace('otro', ETIQUETA[i.tipo]).replace(/^[a-z]+$/, (f) => f.toUpperCase()) : ETIQUETA[i.tipo] })
  if (i.stream && !directo) tipo.className = 'red'
  const medidas = Object.assign(document.createElement('span'), { className: 'muted', textContent: i.tipo === 'documento' ? i.sitio : i.respaldos?.length ? 'Original' : i.ancho && i.alto ? `${i.ancho}×${i.alto}` : '' })
  const uno = Object.assign(document.createElement('button'), { type: 'button', className: 'uno', textContent: '↓', title: 'Descargar solo esta' })
  uno.setAttribute('aria-label', 'Descargar solo esta')
  uno.onclick = () => bajar([i])
  const r = conocidos.get(i.url), mayor = r?.ancho > i.ancho && i.ancho ? r : null
  if (mayor || r?.peso) medidas.textContent = [r.peso && mb(r.peso), i.tipo === 'documento' && i.sitio, mayor && r.ancho >= i.ancho * 1.5 && `${Math.round(r.ancho / i.ancho)} veces más ancha`].filter(Boolean).join(' · ')
  if (/^\d+×\d+$/.test(medidas.textContent)) medidas.classList.add('repetida') // en la ficha ya va en su línea
  const cara = Object.assign(document.createElement('span'), { className: 'cara' }), copia = i.ancho && i.alto && !i.stream ? `${i.ancho}×${i.alto}` : ''
  if (mayor) cara.append(Object.assign(document.createElement('s'), { textContent: copia }), Object.assign(document.createElement('em'), { textContent: `${r.ancho}×${r.alto}` }))
  else cara.textContent = i.tipo === 'documento' ? '' : copia // la duración ya va sobre la miniatura
  info.append(Object.assign(document.createElement('span'), { className: 'nombre', textContent: tituloDe(i), title: i.tipo === 'documento' ? nombreDoc(i) : '' }), cara, tipo, medidas, uno)

  const dato = datoDe(i)
  if (dato) t.append(Object.assign(document.createElement('span'), { className: 'dato', textContent: dato }))
  const caja = vista(i)
  t.append(caja, info, ver, check)
  // El vídeo abierto se reproduce en su propio recuadro, que ya es grande; el resto, en el visor.
  if (i.foco && i.tipo === 'video') enSuSitio(caja, i)
  else if (i.tipo !== 'documento') VISOR.en(ver, () => enGrande(i))
  if (hecho) {
    const marca = Object.assign(document.createElement('span'), { className: 'hecho' })
    for (const [k, d] of Object.entries(ICONO_HECHO)) if (hecho.includes(k)) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path')
      svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); path.setAttribute('d', d)
      svg.append(path); marca.append(svg)
    }
    t.firstChild.append(marca)
  }
  return t
}

/** Lleva la pestaña hasta donde está el archivo y lo señala. */
async function irA(i) {
  const pagina = datos.pagina
  estado('')
  const m = {
    urls: [i.url, i.de, ...(i.des || []), ...(i.respaldos || []), i.vista, i.poster, i.pagina].filter(Boolean),
    post: i.post || M.publicacion(i.pagina)?.id || '', y: i.y ?? null,
  }
  const [r] = await chrome.scripting.executeScript({ target: { tabId: (await pestana()).id }, func: async (m) => ({ esta: await COSECHA.ir(m), bajado: COSECHA.bajado }), args: [m] }).catch(() => [])
  if (datos?.pagina !== pagina) return
  if (r?.result) datos.bajado = r.result.bajado
  if (!r?.result?.esta) estado('Ese archivo ya no está a la vista en la página. Puedes descargarlo o guardarlo igual.')
  pintarInicio()
}
const pintarInicio = () => { $('#btn-inicio').hidden = !datos || !(datos.bajado > 400 || $('#lista').scrollTop > 400) }

function pintar() {
  if (filtro === 'elegidos' && !elegidos.size) return filtrar(previo)
  pintarPerfil()
  const enVisor = filtro === 'pantalla' && !!datos.documento?.modo // en un visor por páginas, las imágenes a la vista son el propio documento
  const lista = enVisor ? [] : visibles(), sinFoco = orden !== 'pagina' || filtro === 'elegidos'
  // Con un orden pedido, lo abierto entra en su puesto como uno más.
  const foco = sinFoco ? [] : lista.filter((i) => i.foco), resto = sinFoco ? lista : lista.filter((i) => !i.foco)
  // Un reproductor en streaming no trae miniatura: si lo abierto es él y una sola imagen, esa es su portada.
  const portadas = foco.filter((i) => i.tipo === 'imagen'), sueltos = foco.filter((i) => i.stream && !i.poster)
  if (portadas.length === 1 && sueltos.length === 1) sueltos[0].poster = portadas[0].url
  $('#grid-foco').replaceChildren(...foco.map(ficha))
  $('#grid-resto').replaceChildren(...resto.slice(0, tope).map(ficha))
  $('#titulo-resto').textContent = filtro === 'documento' && lista.length ? resumenDocs(lista) : filtro === 'elegidos' ? 'Elegidos' : orden !== 'pagina' ? ORDENES.find(([k]) => k === orden)[1] : filtro === 'pantalla' && resto.length ? 'También en pantalla' : foco.length || filtro === 'pantalla' ? 'Resto de la página' : 'Toda la página'
  $('#sec-foco').hidden = !foco.length
  $('#sec-resto').hidden = false
  const solo = !lista.length && ['pantalla', 'documento'].includes(filtro) && !!datos.documento // nada más a la vista: el documento ocupa su sitio
  $('#abierto').hidden = !solo
  document.body.classList.toggle('solo-documento', solo && !elegidos.size)
  $('#vacio').hidden = !!lista.length || solo
  if (!lista.length) $('#vacio-txt').textContent = filtro === 'pantalla' ? 'Nada a la vista: prueba «Todo».' : tramo && !hay('duracion') ? SIN_DURACION() : umbral || dias || tramo ? 'Nada cumple esos filtros en lo que se ha cargado.' : 'No hay medios de este tipo aquí.'
  $('#cuenta').textContent = `${datos.items.length} en la página`
  pintarFormatos()
  pintarControles()
  pintarPestanas()
  pintarInicio()
  contar()
}
/** «4 documentos · 12,3 MB»; el peso, solo cuando se sabe el de todos. */
function resumenDocs(lista) {
  const pesos = lista.map((i) => conocidos.get(i.url)?.peso || 0)
  return `${lista.length} documento${lista.length === 1 ? '' : 's'}${pesos.every(Boolean) ? ` · ${mb(pesos.reduce((a, b) => a + b, 0))}` : ''}`
}
/** Cuántos hay en cada pestaña, y la marca azul bajo la activa. */
function pintarPestanas() {
  for (const b of $('#filtros').children) {
    const f = b.dataset.f, n = datos.items.filter((i) => (!i.portada || f === 'imagen') && (f === 'todo' || (f === 'pantalla' ? enPantalla(i) : i.tipo === f))).length + (f === 'documento' && datos.documento ? 1 : 0)
    b.dataset.n = n > 9999 ? corta.format(n) : n
    b.classList.toggle('sin-nada', !n)
  }
  marcarPestana()
}
function marcarPestana() {
  const nav = $('#filtros'), b = nav.querySelector('.is-active')
  nav.classList.toggle('sin-marca', !b)
  if (b) { nav.style.setProperty('--x', `${b.offsetLeft}px`); nav.style.setProperty('--ancho', `${b.offsetWidth}px`) }
}
new ResizeObserver(marcarPestana).observe($('#filtros'))
document.fonts.ready.then(marcarPestana)

function contar() {
  const vistos = datos ? visibles() : [], puestos = vistos.filter((i) => elegidos.has(i.url)).length, todos = !!puestos && puestos === vistos.length
  $('#btn-todos').setAttribute('aria-pressed', todos ? 'true' : puestos ? 'mixed' : 'false')
  $('#btn-todos-txt').textContent = todos ? 'Quitar todo' : 'Elegir todo'
  $('#btn-todos').disabled = !vistos.length
  $('#eleccion').hidden = !elegidos.size || !datos
  $('#btn-ver').textContent = filtro === 'elegidos' ? 'Ver todo' : elegidos.size === 1 ? 'Ver 1 elegido' : `Ver ${elegidos.size} elegidos`
  $('#btn-ver').setAttribute('aria-pressed', filtro === 'elegidos')
  if (bajando) return
  // Lo elegido se va leyendo mientras se elige; con listas largas, solo el principio.
  if (tocado) datos?.items.filter((i) => i.stream && elegidos.has(i.url)).slice(0, 12).forEach(adelantar)
  // Sin nada elegido, un clic baja todo lo de la pestaña.
  $('#btn-bajar').textContent = elegidos.size || !vistos.length ? `Descargar (${elegidos.size})` : `Descargar todo (${vistos.length})`
  $('#btn-bajar').disabled = !datos || !(elegidos.size || vistos.length)
}

const FALTA_MOTOR = M.tienda ? 'este vídeo necesita el motor, un programa aparte: está en eyver.top/p/serapeo' : 'este vídeo pide el motor: actívalo en Ajustes → Motor de vídeo'

// El motor queda encendido mientras el panel está abierto: arrancar Python y yt-dlp cuesta más de un segundo.
let puerto = null, primerId = 0
const oyentes = new Set()
function conectar() {
  if (puerto) return puerto
  const p = puerto = chrome.runtime.connectNative(MOTOR.HOST)
  p.onMessage.addListener((m) => oyentes.forEach((f) => f(m)))
  p.onDisconnect.addListener(() => {
    const motivo = chrome.runtime.lastError?.message || ''
    if (puerto === p) puerto = null
    oyentes.forEach((f) => f({ caido: motivo }))
  })
  return p
}

/** El motor lee ya la página del vídeo abierto; al pulsar Descargar solo le queda bajarlo. */
const adelantados = new Set()
function adelantar(i) {
  if (bajando) return
  const { url, pagina, varios } = pedido(i)
  if (adelantados.has(url + pagina)) return
  adelantados.add(url + pagina)
  try { conectar().postMessage({ preparar: { url, pagina, varios } }) } catch {}
}

// El vídeo abierto se baja sin esperar a que lo pidan: al pulsar Descargar ya está, o le falta menos.
let adelanto = false, enAdelanto = '', esperaAdelanto = null
function bajarYa(i) {
  if (bajando) return
  const p = i && adelanto ? pedido(i, calidad === 'audio') : null
  const clave = p ? JSON.stringify([p.url, p.pagina, p.calidad, p.modo, p.titulo, p.duracion, p.manifiestos, p.sinAdultos]) : ''
  if (clave === enAdelanto) return
  const habia = !!enAdelanto
  enAdelanto = clave
  clearTimeout(esperaAdelanto)
  // Un momento de margen: quien va pasando vídeos no los quiere todos.
  if (p || habia) esperaAdelanto = setTimeout(() => { if (!bajando) try { conectar().postMessage({ adelantar: p }) } catch {} }, p ? 1500 : 0)
}

/** Baja vídeos con el motor nativo: Chrome lo arranca al conectar, no hay nada que encender.
 *  Si falta, abre su instalación y la descarga espera: sigue sola en cuanto contesta. conOtraVia(n) dice cuáles puede bajar Chrome mientras tanto. */
function motor(pedidos, p, conOtraVia = () => false) {
  return new Promise((listo) => {
    const base = primerId
    primerId += pedidos.length
    const avances = pedidos.map(() => ({ bytes: 0, total: 0 })), pendientes = new Set(pedidos.keys())
    const archivos = [], fallos = []
    const acabar = () => { $('#btn-cancelar').hidden = true; oyentes.delete(oir); listo({ archivos, fallos }) }
    const sumar = (k) => avances.reduce((n, a) => n + a[k], 0)
    const rendir = (ns, error) => { for (const n of [...ns]) { pendientes.delete(n); fallos.push({ n, error }) } if (!pendientes.size) acabar() }
    let caidas = 0, esperando = false
    async function esperarMotor() {
      esperando = true
      p.texto('Activa el motor en la pestaña abierta: la descarga sigue sola')
      $('#btn-cancelar').onclick = () => rendir(pendientes, 'cancelada')
      MOTOR.abrir()
      while (pendientes.size && !(await MOTOR.probar())) await new Promise((r) => setTimeout(r, 2000))
      esperando = false
      if (pendientes.size) lanzar()
    }
    const oir = (m) => {
      if (esperando) return
      if (m.caido !== undefined) {
        if (MOTOR.falta(m.caido)) {
          rendir(M.tienda ? pendientes : [...pendientes].filter(conOtraVia), FALTA_MOTOR)
          if (pendientes.size) esperarMotor()
        } else if (++caidas < 2) lanzar() // un cierre suelto se arregla arrancándolo otra vez
        else rendir(pendientes, M.tienda ? 'el motor de vídeo se cerró: vuelve a instalarlo desde eyver.top/p/serapeo' : 'el motor de vídeo se cerró: reinstálalo en Ajustes → Motor de vídeo')
        return
      }
      m = { ...m, id: m.id - base }
      if (!pendientes.has(m.id)) return
      if (m.estado === 'progreso') {
        if (m.fase === 'uniendo') { if (pendientes.size === 1) p.texto('Uniendo vídeo y audio…'); return }
        avances[m.id] = m
      } else {
        pendientes.delete(m.id)
        if (m.estado === 'listo') { archivos.push(...m.archivos); avances[m.id].bytes = avances[m.id].total } else fallos.push({ n: m.id, error: m.error })
        if (!pendientes.size) return acabar()
      }
      p.avance(sumar('bytes'), avances.every((a) => a.total) ? sumar('total') : 0, pedidos.length - pendientes.size)
    }
    oyentes.add(oir)
    $('#btn-cancelar').hidden = false
    function lanzar() {
      let pt
      try { pt = conectar() } catch (e) { return oir({ caido: e.message }) }
      $('#btn-cancelar').onclick = () => { for (const n of pendientes) pt.postMessage({ cancelar: base + n }) }
      for (const n of pendientes) pt.postMessage({ id: base + n, ...pedidos[n] })
    }
    lanzar()
  })
}

/** Solo el sonido se copia sin convertir: es lo más rápido y no pierde calidad. */
const comoSale = (audio) => (audio ? { modo: 'audio', original: true } : { calidad })
const cuantos = (n, audio) => `${n} ${audio ? 'audio' : 'vídeo'}${n === 1 ? '' : 's'}`

/** Lo que el motor necesita saber de un vídeo. Se arma antes de empezar: cambiar de pestaña no lo altera. */
function pedido(i, audio) {
  const suya = i.stream && (i.pagina === datos.pagina || datos.items.filter((x) => x.stream).length === 1)
  const listas = suya ? datos.listas : []
  return {
    url: i.stream ? i.pagina : i.url,
    manifiestos: listas.map((l) => l.url),
    duracion: i.duracion,
    pagina: /^https?:/.test(i.referer) ? `${i.referer}/` : /^https?:/.test(listas.at(-1)?.de) && new URL(listas.at(-1).de).origin !== new URL(datos.pagina).origin ? `${listas.at(-1).de}/` : datos.pagina,
    titulo: (i.puesto || '') + (i.nombre?.replace(/\.\w+$/, '') || datos.titulo), sitio: datos.host.replace(/^www\./, ''),
    varios: !!M.plataforma(i.pagina), ...comoSale(audio), porAutor, autor: autorDe(i), sinAdultos: M.sinAdultos,
  }
}

let porAutor = true
/** Subcarpeta de lo que se baja: en un perfil, la suya; en un feed, la de quien publica. '' si no se sabe o está desactivada. */
const autorDe = (i) => (porAutor ? M.carpetaAutor(M.autorDe(datos.pagina) || i.autor || M.autorDe(i.publicacion) || M.autorDe(i.pagina)) : '')
/** Carpeta donde quedaron los archivos del motor; con varios autores, la que los reúne. */
function carpetaDe(archivos, comun) {
  const suyas = new Set(archivos.map((a) => a.split(/[\\/]/).slice(0, -1)).map((p) => p.slice(p.findLastIndex((x) => x === 'Serapeo' || x === 'Copal')).join('/')))
  comun = comun.replace(/^Serapeo/, [...suyas][0]?.split('/')[0] || 'Serapeo') // un motor sin actualizar aún guarda en «Copal»
  return suyas.size === 1 && [...suyas][0].startsWith(comun) ? [...suyas][0] : comun
}

const PARALELAS = 16
const mb = (b) => b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`
const SIN_DATOS_MS = 30000, MAX_EN_ZIP = 500 * 1048576 // más grande: lo baja Chrome aparte, sin pasar por la memoria del panel
const MAX_POR_ZIP = 1024 * 1048576, BLOQUE = 8 * 1048576
let bajando = false, ocultar = null

/** Tarjeta de progreso del pie: vista previa, barra y cifras en vivo. */
function barra(lista, titulo) {
  const caja = $('#bajada')
  let t0 = performance.now(), previos = null // lo que ya estaba bajado de antemano no cuenta para la velocidad
  clearTimeout(ocultar)
  caja.hidden = false
  caja.className = 'bajada'
  $('#bajada-vista').replaceChildren(vista(lista.find((i) => i.tipo === 'video') || lista[0], true))
  $('#bajada-titulo').textContent = titulo
  $('#btn-bajar').classList.add('cargando')
  $('#btn-bajar').disabled = true
  $('#btn-bajar').textContent = 'Descargando…'
  const pintarBarra = (pct, texto) => {
    caja.classList.toggle('indef', pct == null)
    $('#barra-i').style.width = pct == null ? '' : `${pct}%`
    $('#barra').setAttribute('aria-valuenow', pct ?? 0)
    $('#bajada-detalle').textContent = texto
  }
  pintarBarra(null, 'Empezando…')
  return {
    texto: (t) => pintarBarra(100, t),
    avance(bytes, total, hechos = 0, de = 0) {
      if (de) return pintarBarra(Math.round((hechos / de) * 100), `Página ${hechos} de ${de}`)
      if (previos === null && bytes) { previos = performance.now() - t0 < 500 ? bytes : 0; if (previos) t0 = performance.now() }
      const vel = (bytes - previos) / Math.max(0.25, (performance.now() - t0) / 1000)
      const pct = total ? Math.min(100, Math.round((bytes / total) * 100)) : lista.length > 1 ? Math.round((hechos / lista.length) * 100) : null
      pintarBarra(pct, [lista.length > 1 && `${hechos}/${lista.length}`, total ? `${mb(bytes)} de ${mb(total)}` : bytes && mb(bytes), vel > 0 && `${mb(vel)}/s`].filter(Boolean).join(' · '))
    },
    fin(ok, texto) {
      pintarBarra(100, texto)
      caja.classList.add(ok ? 'ok' : 'mal')
      $('#bajada-titulo').textContent = ok ? '✓ Listo' : 'Algo falló'
      $('#btn-bajar').classList.remove('cargando')
      contar()
      clearTimeout(ocultar)
      ocultar = setTimeout(() => { if (!bajando) { caja.hidden = true; $('#bajada-vista').replaceChildren() } }, 6000)
    },
  }
}

/** Sigue una descarga de Chrome hasta que termina, avisando del progreso. */
function seguir(id, p) {
  let ultimos = -1, desde = Date.now()
  return new Promise((listo) => {
    const mirar = async () => {
      try {
        const [d] = await chrome.downloads.search({ id })
        if (!d) return listo({ state: 'interrupted', error: 'cancelada' })
        p?.avance(d.bytesReceived, d.totalBytes > 0 ? d.totalBytes : 0)
        if (d.bytesReceived !== ultimos) { ultimos = d.bytesReceived; desde = Date.now() }
        // Parada sin avanzar: el panel se libera y Chrome la sigue intentando por su cuenta.
        if (d.state === 'in_progress' && Date.now() - desde > SIN_DATOS_MS) listo({ state: 'interrupted', error: 'sin avanzar; sigue en las descargas de Chrome' })
        else if (d.paused) listo({ state: 'interrupted', error: 'en pausa en Chrome' })
        else if (d.state === 'in_progress') setTimeout(mirar, 150)
        else listo(d)
      } catch (e) { listo({ state: 'interrupted', error: e.message }) }
    }
    mirar()
  })
}

const enInstagram = () => /(^|\.)instagram\.com$/.test(datos?.host || '')
// Con un orden pedido, el puesto va delante del nombre: la carpeta queda ordenada igual que el panel.
/** Un documento se llama como diga su servidor; si no dice nada, como su enlace. */
const nombreDoc = (i, r = conocidos.get(i.url)) => DOCUMENTOS.nombreFinal(r?.nombre || i.nombre, r?.mime, r?.nombre ? '' : i.ext, M.limpio)
const nombreDe = (i, n, mime) => (i.puesto || '') + (i.tipo === 'documento' ? nombreDoc(i) : i.nombre || M.nombreArchivo(i.url, i.tipo, n, mime || conocidos.get(i.url)?.mime))
/** Direcciones que se prueban al bajar: la ya comprobada o, si no, el original y detrás la copia que muestra la página. */
const fuentes = (i) => (conocidos.get(i.url) ? [conocidos.get(i.url).url] : [i.url, ...(i.respaldos || [])])

// Se ejecuta en la pestaña de Instagram, con la sesión que ya está abierta ahí. El número es el identificador público de su web.
const pedirInstagram = async (id) => {
  const r = await fetch(`/api/v1/media/${id}/info/`, { headers: { 'X-IG-App-ID': '936619743392459' }, signal: AbortSignal.timeout(15000) })
  return r.ok ? r.json() : null
}

/** Lo que Instagram da con la sesión abierta, publicación a publicación. Usa una pestaña suya; si no hay, abre una detrás y la cierra. */
async function conSesion(enlaces) {
  const salida = new Map(), cola = [...new Set(enlaces)]
  if (!cola.length) return salida
  let tab = (await chrome.tabs.query({ url: 'https://www.instagram.com/*' })).find((t) => !t.discarded), propia = false
  try {
    if (!tab) {
      propia = true
      tab = await chrome.tabs.create({ url: 'https://www.instagram.com/', active: false })
      for (let n = 0; n < 60 && (await chrome.tabs.get(tab.id)).status !== 'complete'; n++) await new Promise((r) => setTimeout(r, 250))
    }
    const trabajador = async () => {
      for (let u; (u = cola.shift());) {
        try {
          const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: pedirInstagram, args: [M.instagram(u).id] })
          salida.set(u, M.mediosInstagram(r.result))
        } catch {}
      }
    }
    await Promise.all([trabajador(), trabajador(), trabajador()])
  } catch {} finally { if (propia && tab) chrome.tabs.remove(tab.id).catch(() => {}) }
  return salida
}
/** Los medios de una publicación como elementos que baja Chrome. */
const comoArchivos = (enlace, medios, i = {}) => medios.map((m, n) => ({ ...m, post: M.publicacion(enlace)?.id, parte: medios.length > 1 ? n + 1 : undefined, poster: i.poster, puesto: i.puesto,
  nombre: `instagram-${M.instagram(enlace).codigo}${medios.length > 1 ? `-${n + 1}` : ''}.${M.formato(m.url) || (m.tipo === 'video' ? 'mp4' : 'jpg')}` }))

// Cómo se llaman los ZIP y las capturas: por la dirección de la página o por el título de la ventana.
let nombres = 'url'
const nombrePagina = (d) => M.nombrePagina(d.pagina, d.titulo, nombres)
const guardar = (url, filename) => chrome.downloads.download({ url, filename, conflictAction: 'uniquify' })

async function uno(i, carpeta, p, signal, n = 1) {
  const esDoc = i.tipo === 'documento'
  if (esDoc && !conocidos.get(i.url)) conocidos.set(i.url, await DOCUMENTOS.comprobar(fuentes(i), (u) => M.esRedLocal(u, datos.host)))
  const real = !esDoc && i.respaldos?.length && !conocidos.get(i.url) ? await M.disponible(fuentes(i)) : null
  if (signal?.aborted) throw new Error('cancelada')
  const id = await guardar(real?.url || fuentes(i).at(-1), `${carpeta}/${nombreDe(i, n, real?.mime)}`), parar = () => chrome.downloads.cancel(id).catch(() => {})
  signal?.addEventListener('abort', parar)
  if (signal?.aborted) parar()
  const d = await seguir(id, p)
  signal?.removeEventListener('abort', parar)
  if (signal?.aborted && d.state !== 'complete') throw new Error('cancelada')
  if (d.state !== 'complete') throw new Error(d.error || 'interrumpida')
  return `Guardado en Descargas/${carpeta}/${d.filename.split(/[\\/]/).pop()}.`
}

/** Varios archivos, cada uno por su lado y sin descomprimir nada después. El ZIP tarda algo menos: 1,6 s frente a 2,4 s con doce de 3 MB. */
async function sueltos(lista, carpeta, p, deQuien, signal) {
  const recibido = lista.map(() => 0), tamano = lista.map(() => 0), bien = [], mal = []
  const sumar = (xs) => xs.reduce((a, b) => a + b, 0)
  let siguiente = 0
  const avisar = () => p.avance(sumar(recibido), tamano.every(Boolean) ? sumar(tamano) : 0, bien.length + mal.length)
  const trabajador = async () => {
    while (siguiente < lista.length && !signal.aborted) {
      const n = siguiente++, i = lista[n]
      try {
        await uno(i, [carpeta, deQuien(i)].filter(Boolean).join('/'), { avance: (b, t) => { recibido[n] = b; tamano[n] = t; avisar() } }, signal, n + 1)
        bien.push(i)
      } catch { mal.push(i) }
      avisar()
    }
  }
  await Promise.all(Array.from({ length: Math.min(PARALELAS, lista.length) }, trabajador))
  if (signal.aborted) throw new Error('cancelada')
  if (!bien.length) throw new Error('no se pudo bajar nada')
  return { aviso: `${bien.length} archivo${bien.length === 1 ? '' : 's'} en Descargas/${carpeta}.${notaPerdidos(mal)}`, bien }
}
const notaPerdidos = (xs) => (xs.length ? ` ${xs.length} no se ${xs.length === 1 ? 'pudo' : 'pudieron'} bajar: ${xs.slice(0, 2).map((i) => i.nombre || tituloDe(i)).join(', ')}${xs.length > 2 ? '…' : ''}.${xs.some((i) => i.tipo === 'documento') ? ' Ábrelo en su página: puede pedir que inicies sesión.' : ''}` : '')

/** Varios archivos: se bajan en paralelo dentro del panel y salen en un solo ZIP. */
async function varios(lista, carpeta, p, base, deQuien = () => '', signal = null) {
  // Un solo autor: el ZIP va a su carpeta. Varios: uno solo, con una carpeta por autor dentro.
  const suyos = new Set(lista.map(deQuien)), dentro = (i) => (suyos.size > 1 && deQuien(i) ? `${deQuien(i)}/` : '')
  if (suyos.size === 1 && deQuien(lista[0])) carpeta += `/${deQuien(lista[0])}`
  const recibido = lista.map(() => 0), tamano = lista.map(() => 0), fallidos = [], internos = new Set()
  let archivos = [], volcado = Promise.resolve()
  let siguiente = 0, hechos = 0, parte = 0, guardados = 0, peso = 0
  const sumar = (xs) => xs.reduce((a, b) => a + b, 0)
  const avisar = () => p.avance(sumar(recibido), tamano.every(Boolean) ? sumar(tamano) : 0, hechos)
  /** Cierra un ZIP con lo que hay y suelta esa memoria: un lote enorme sale en varios. */
  function volcar(ultimo) {
    const enZip = archivos.filter(Boolean)
    archivos = []; peso = 0
    if (!enZip.length) return
    parte++
    const nombre = `${carpeta}/${base}${ultimo && parte === 1 ? '' : `-${parte}`}.zip`
    volcado = volcado.then(async () => {
      const url = URL.createObjectURL(ZIP.crear(enZip))
      let d
      try { d = await seguir(await guardar(url, nombre)) } finally { URL.revokeObjectURL(url); await ZIP.borrar(enZip.map((a) => a.datos)) }
      if (d.state !== 'complete') throw new Error(d.error || 'interrumpida')
      guardados += enZip.length
    })
    volcado.catch(() => {}) // se atiende al final
  }
  /** El original si existe; si no, la copia que enseña la página. */
  async function abrir(i, signal) {
    let error
    for (const u of fuentes(i)) {
      try {
        const r = await fetch(u, { credentials: 'include', signal })
        if (M.esRedLocal(r.url, datos.host)) throw new Error('redirigido a la red interna')
        if (r.ok && r.body && !/^text\/html/.test(r.headers.get('content-type') || '')) {
          if (i.tipo === 'documento') conocidos.set(i.url, { url: u, mime: r.headers.get('content-type'), nombre: DOCUMENTOS.nombreServidor(r.headers.get('content-disposition')) })
          return r
        }
        await r.body?.cancel()
        error = new Error(r.status)
      } catch (e) { error = e; if (signal.aborted) break }
    }
    throw error
  }
  async function trabajador() {
    while (siguiente < lista.length && !signal?.aborted) {
      const n = siguiente++, i = lista[n]
      // Un servidor que deja de mandar datos no puede colgar el panel: 30 s callado y se aborta.
      const corte = new AbortController()
      let reloj = setTimeout(() => corte.abort(), SIN_DATOS_MS), disco
      const parar = () => corte.abort()
      signal?.addEventListener('abort', parar)
      try {
        const r = await abrir(i, corte.signal)
        tamano[n] = Number(r.headers.get('content-length')) || 0
        if (tamano[n] > MAX_EN_ZIP) throw new Error('grande')
        // Lo bajado pasa a disco cada pocos MB, como en sitio.js.
        disco = await ZIP.temporal()
        const lector = r.body.getReader()
        let trozos = [], suelto = 0, crc = 0
        for (;;) {
          const { done, value } = await lector.read()
          if (done) break
          clearTimeout(reloj); reloj = setTimeout(() => corte.abort(), SIN_DATOS_MS)
          crc = ZIP.crc32(crc, value); trozos.push(value); recibido[n] += value.length; suelto += value.length
          if (suelto >= BLOQUE) { await disco.escribir(trozos); trozos = []; suelto = 0 }
          if (recibido[n] > MAX_EN_ZIP) throw new Error('grande')
          avisar()
        }
        await disco.escribir(trozos)
        tamano[n] = recibido[n]
        archivos[n] = { nombre: dentro(i) + nombreDe(i, n + 1, r.headers.get('content-type')), crc, datos: await disco.cerrar() }
        peso += recibido[n]
        if (peso > MAX_POR_ZIP) volcar()
      } catch (e) {
        await disco?.tirar()
        recibido[n] = 0
        fallidos.push(i)
        if (e.message === 'redirigido a la red interna') internos.add(i) // eso no se reintenta aparte
      } finally { clearTimeout(reloj); signal?.removeEventListener('abort', parar); corte.abort() }
      hechos++
      avisar()
    }
  }
  await Promise.all(Array.from({ length: Math.min(PARALELAS, lista.length) }, trabajador))
  if (signal?.aborted) {
    await volcado.catch(() => {})
    await ZIP.borrar(archivos.filter(Boolean).map((a) => a.datos))
    throw new Error('cancelada')
  }

  volcar(true)
  await volcado
  let texto = guardados ? `${parte > 1 ? `${parte} ZIP` : 'ZIP'} con ${guardados} archivo${guardados === 1 ? '' : 's'} en Descargas/${carpeta}.` : ''
  // Lo que el panel no pudo leer (servidor que exige su página de origen) lo baja Chrome uno a uno.
  let sueltos = 0
  const bien = lista.filter((i) => !fallidos.includes(i))
  // Un documento que no se entrega solo daría una página de aviso: ese no se insiste.
  for (const i of fallidos.filter((x) => x.tipo !== 'documento' && !internos.has(x))) { try { await guardar(fuentes(i).at(-1), `${carpeta}/${dentro(i)}${nombreDe(i, 0)}`); sueltos++; bien.push(i) } catch {} }
  if (!guardados && !sueltos) throw new Error('no se pudo bajar nada')
  if (sueltos) texto += ` ${sueltos} más, fuera del ZIP.`
  const perdidos = lista.filter((i) => !bien.includes(i))
  texto += notaPerdidos(perdidos)
  return { aviso: texto.trim(), bien }
}

async function bajar(items, audio = calidad === 'audio') {
  if (bajando) return
  bajando = true
  // Sin esta carpeta fijada antes, cambiar de pestaña mientras se resuelve cambiaría el destino.
  const carpeta = `Serapeo/${datos.host.replace(/^www\./, '') || 'pagina'}`, deInstagram = enInstagram(), base = nombrePagina(datos)
  const avisos = [], bien = []
  $('#btn-bajar').disabled = true
  try {
    const pedidos = new Map(items.map((i) => [i, pedido(i, audio)])), autores = new Map(items.map((i) => [i, autorDe(i)]))
    const videos = items.filter((i) => i.stream || i.tipo === 'video')
    const directos = items.filter((i) => !videos.includes(i))
    if (videos.length) {
      const p = barra(videos, videos.length > 1 ? `Bajando ${cuantos(videos.length, audio)}` : audio ? 'Bajando audio' : 'Bajando vídeo')
      const { archivos, fallos } = await motor(videos.map((i) => pedidos.get(i)), p, (n) => !audio && (!videos[n].stream || !!M.instagram(videos[n].pagina)))
      const rotos = new Set(fallos.map((f) => f.n))
      if (!audio) bien.push(...videos.filter((_, n) => !rotos.has(n))) // con solo el audio, el vídeo sigue sin bajar
      // Instagram: el motor llega a 1080p sin sesión. Lo que no pueda leer (cuentas privadas) sale de la sesión abierta.
      const cerradas = fallos.filter((f) => !audio && f.error !== 'cancelada' && videos[f.n].stream && M.instagram(videos[f.n].pagina))
      const sesion = await conSesion(cerradas.map((f) => videos[f.n].pagina))
      for (const f of cerradas) {
        const v = videos[f.n], suyos = (sesion.get(v.pagina) || []).filter((m) => m.tipo === 'video')
        if (!suyos.length) continue
        const nuevos = comoArchivos(v.pagina, suyos, v)
        nuevos.forEach((x) => autores.set(x, autores.get(v)))
        directos.push(...nuevos)
        fallos.splice(fallos.indexOf(f), 1)
      }
      // Un vídeo con archivo propio no depende del motor (ni de que el sitio lo acepte): lo baja Chrome.
      const propios = fallos.filter((f) => !audio && !videos[f.n].stream && f.error !== 'cancelada')
      directos.push(...propios.map((f) => videos[f.n]))
      const perdidos = fallos.filter((f) => !propios.includes(f))
      if (archivos.length) {
        try { conectar().postMessage({ revelar: archivos[0] }) } catch {}
      }
      if (archivos.length) avisos.push(`${cuantos(archivos.length, audio)} en Descargas/${carpetaDe(archivos, carpeta)}.`)
      for (const e of new Set(perdidos.map((f) => f.error))) avisos.push(`No se pudo: ${e}.`)
      if (deInstagram && perdidos.some((f) => M.instagram(videos[f.n].pagina))) avisos.push('Instagram no entregó el vídeo: abre tu sesión en esa pestaña y repite.')
      p.fin(!perdidos.length, avisos.join(' ') || 'Lo baja Chrome…')
    }
    if (directos.length) {
      const enZip = entrega !== 'sueltos', p = barra(directos, directos.length > 1 ? `${enZip ? 'Comprimiendo' : 'Bajando'} ${directos.length} archivos${enZip ? ' en un ZIP' : ''}` : 'Descargando')
      const corte = new AbortController(), deQuien = (i) => autores.get(i) || ''
      let ok = true, aviso
      $('#btn-cancelar').hidden = false
      $('#btn-cancelar').onclick = () => corte.abort()
      try {
        const r = directos.length === 1 ? { aviso: await uno(directos[0], [carpeta, deQuien(directos[0])].filter(Boolean).join('/'), p, corte.signal), bien: directos } : enZip ? await varios(directos, carpeta, p, base, deQuien, corte.signal) : await sueltos(directos, carpeta, p, deQuien, corte.signal)
        aviso = r.aviso
        bien.push(...r.bien)
      } catch (e) {
        ok = false
        aviso = e.message === 'cancelada' ? 'Descarga cancelada.' : `La descarga falló (${e.message}).`
      } finally { $('#btn-cancelar').hidden = true }
      avisos.push(aviso)
      p.fin(ok, aviso)
    }
  } catch (e) { avisos.push(`La descarga falló (${e.message}).`) } finally { bajando = false }
  $('#btn-bajar').classList.remove('cargando')
  anotarBajados(bien)
  estado(avisos.join(' '))
  contar()
}

/** Si no se puede anotar, solo falta la marca: la descarga ya está hecha. */
const anotarBajados = (items) => items.length && pedirFondo({ serapeo: 'anotar-bajados', huellas: items.map(M.huella) }).catch(() => {})

/** Una lista de enlaces pegada: los vídeos van al motor en paralelo y las imágenes, a Chrome. Devuelve los que fallaron. */
async function bajarEnlaces(enlaces) {
  if (bajando) return enlaces
  bajando = true
  const sitio = (u) => new URL(u).hostname.replace(/^www\./, ''), deEnlace = (u) => (porAutor ? M.carpetaAutor(M.autorDe(u)) : '')
  const audio = calidad === 'audio', errores = new Map(), bien = [] // enlace → motivo
  const p = barra(enlaces.map((url) => ({ stream: true, tipo: 'video', url, pagina: url, poster: M.miniaturaYouTube(url) })), `Bajando ${enlaces.length} enlace${enlaces.length === 1 ? '' : 's'}`)
  let videos = 0, sueltos = 0, soloVideo = 0, tapadas = false
  try {
    // Un enlace que no es de una red puede ser el propio archivo: se pregunta por su original.
    enlaces.filter(M.vetada).forEach((u) => errores.set(u, M.motivo(u)))
    const archivos = new Map(), docs = enlaces.filter((u) => !errores.has(u) && !M.plataforma(u) && (DOCUMENTOS.deEnlace(u)?.modo || /^Google|^Dropbox$|^SharePoint$|^arXiv$/.test(DOCUMENTOS.deEnlace(u)?.sitio))), cola = enlaces.filter((u) => !M.plataforma(u) && !errores.has(u) && !docs.includes(u))
    const mirar = async () => {
      for (let u; (u = cola.shift());) {
        const real = await M.disponible(M.originales(u))
        if (real && !/^video\//.test(real.mime) && M.formato(real.url, real.mime)) archivos.set(u, [{ url: real.url, nombre: M.nombreArchivo(real.url, 'imagen', 1, real.mime) }])
      }
    }
    await Promise.all(Array.from({ length: PARALELAS }, mirar))
    // Uno detrás de otro: cada uno ya baja sus páginas a la vez, y Scribd necesita estar a la vista.
    for (const u of docs) { try { tapadas ||= / fuera\.$/.test(await porEnlace(u, p)); sueltos++; bien.push({ tipo: 'documento', url: u, pagina: u }) } catch (e) { errores.set(u, e.message) } }
    const alMotor = enlaces.filter((u) => !archivos.has(u) && !errores.has(u) && !docs.includes(u))
    if (alMotor.length) {
      const r = await motor(alMotor.map((url) => ({
        url, pagina: url, manifiestos: [], sitio: sitio(url), varios: !!M.plataforma(url), ...comoSale(audio), porAutor, autor: deEnlace(url), sinAdultos: M.sinAdultos,
        titulo: M.tipoDe(url) === 'video' ? M.nombreArchivo(url, 'video', 1).replace(/\.\w+$/, '') : '',
      })), p, (n) => !audio && !!M.instagram(alMotor[n]))
      videos = r.archivos.length
      r.fallos.forEach((f) => errores.set(alMotor[f.n], f.error))
      if (!audio) bien.push(...alMotor.filter((u) => !errores.has(u)).map((u) => ({ stream: true, tipo: 'video', url: u, pagina: u })))
      // De Instagram, con la sesión: lo que el motor no pudo leer y las fotos de cada /p/, que el motor no baja.
      const pedir = alMotor.filter((u) => !audio && M.instagram(u) && errores.get(u) !== 'cancelada' && (errores.has(u) || /\/p\//.test(u)))
      if (pedir.length) p.texto('Mirando las fotos y lo que pide sesión…')
      const sesion = await conSesion(pedir)
      for (const u of pedir) {
        const suyos = (sesion.get(u) || []).filter((m) => errores.has(u) || m.tipo === 'imagen')
        if (suyos.length) { archivos.set(u, comoArchivos(u, suyos)); errores.delete(u) } else if (!errores.has(u) && !sesion.get(u)?.length) soloVideo++
      }
      if (r.archivos.length) try { conectar().postMessage({ revelar: r.archivos[0] }) } catch {}
    }
    const lista = [...archivos].flatMap(([de, xs]) => xs.map((x) => ({ ...x, de })))
    const bajarUno = async () => {
      for (let x; (x = lista.shift());) {
        try {
          const d = await seguir(await guardar(x.url, ['Serapeo', sitio(x.de), deEnlace(x.de), x.nombre].filter(Boolean).join('/')))
          if (d.state !== 'complete') throw new Error(d.error || 'interrumpida')
          sueltos++
          bien.push(x)
        } catch (e) { errores.set(x.de, e.message) }
      }
    }
    await Promise.all(Array.from({ length: PARALELAS }, bajarUno))
  } catch (e) { for (const u of enlaces) if (!errores.has(u)) errores.set(u, e.message) } finally { bajando = false }
  const total = videos + sueltos, avisos = [`${total} archivo${total === 1 ? '' : 's'} en Descargas/Serapeo.`]
  if (errores.size) avisos.push(`${errores.size === 1 ? '1 no se pudo bajar y sigue' : `${errores.size} no se pudieron bajar y siguen`} en la lista: ${[...new Set(errores.values())].slice(0, 3).join('; ')}.`)
  if (soloVideo) avisos.push(`Si ${soloVideo === 1 ? 'esa publicación lleva' : 'esas publicaciones llevan'} también fotos, abre tu sesión de Instagram y repite.`)
  if (tapadas) avisos.push('Las páginas que el sitio tapa quedaron fuera.')
  anotarBajados(bien)
  p.fin(!errores.size, avisos.join(' '))
  estado(avisos.join(' '))
  return [...errores.keys()]
}

// ── El documento abierto ──
const formatoElegido = (d) => d.formatos.find(([x]) => x === localStorage.formatoDoc) || d.formatos[0]
function pintarDocumento() {
  const d = datos.documento
  $('#documento').hidden = !d
  if (!d) return
  const [ext] = formatoElegido(d), nombre = ext.toUpperCase()
  $('#documento-titulo').textContent = d.nombre || 'Documento'
  $('#documento-sitio').textContent = [d.sitio, d.paginas && `${d.paginas} páginas`].filter(Boolean).join(' · ')
  if (d.base && !d.paginas) { // Issuu no siempre dice cuántas son
    $('#documento-btn').textContent = 'Contando páginas…'
    $('#documento-btn').disabled = $('#documento-formato').hidden = $('#documento-paginas').hidden = true
    contarPaginas(d).then((lleno) => { if (datos?.documento !== d) return; if (lleno) { datos.documento = lleno; pintarDocumento() } else $('#documento-btn').textContent = 'No se pudieron contar las páginas' })
    return
  }
  // Al pasar a otro documento, sus páginas empiezan sin elegir.
  const elegir = $('#documento-paginas'), campo = elegir.querySelector('input')
  if (elegir.dataset.de !== d.clave) { elegir.dataset.de = d.clave; campo.value = '' }
  elegir.hidden = !d.modo || d.paginas < 2
  const cuales = d.modo && paginasPedidas(d), parte = cuales && cuales.length < d.paginas
  campo.setAttribute('aria-invalid', d.modo && !cuales ? 'true' : 'false')
  $('#documento-paginas-nota').textContent = d.modo && !cuales ? `Entre 1 y ${d.paginas}, como 1-5, 8` : parte ? `${cuales.length} de ${d.paginas}` : ''
  $('#documento-btn').textContent = `Descargar ${nombre || 'original'}`
  $('#documento-btn').disabled = !!(d.modo && !cuales) || bajando
  $('#documento-formato').textContent = nombre
  $('#documento-formato').hidden = d.formatos.length < 2
  $('#abierto-ext').textContent = nombre || DOCUMENTOS.extension(d.nombre).toUpperCase() || 'DOC'
  $('#abierto-titulo').textContent = d.nombre || 'Documento'
  $('#abierto-nota').textContent = (d.modo === 'laminas' ? 'Las láminas en su mayor tamaño: PDF para leer, PPTX para presentar o ZIP con las imágenes.' : d.modo ? 'Las páginas que el visor te enseña: PDF con su texto, ZIP de imágenes o solo el texto.' : d.formatos.length > 1 ? 'El original, en el formato que elijas.' : 'El archivo original, tal como se subió.')
}
$('#documento-formato').onclick = (e) => desplegar(e.currentTarget, datos.documento.formatos.map(([x]) => [x, x.toUpperCase(), x === formatoElegido(datos.documento)[0]]), (x) => { localStorage.formatoDoc = x; pintarDocumento() })
$('#documento-btn').onclick = () => bajarDocumento(datos.documento)

const cuentas = new Map() // la página se relee cada pocos segundos: se cuenta una vez
/** El mismo documento con sus páginas contadas; null si no se pudo. */
async function contarPaginas(d) {
  if (!cuentas.has(d.base)) cuentas.set(d.base, DOCUMENTOS.contar(async (n) => { for (const u of DOCUMENTOS.paginasIssuu(d, n).laminas[n - 1]) if ((await fetch(u, { method: 'HEAD', signal: AbortSignal.timeout(15000) })).ok) return true; return false }).catch(() => 0))
  const n = await cuentas.get(d.base)
  if (!n) cuentas.delete(d.base)
  return n ? DOCUMENTOS.paginasIssuu(d, n) : null
}
/** Las páginas pedidas, desde 0; null si lo escrito no se entiende. */
const paginasPedidas = (d) => DOCUMENTOS.rango($('#documento-paginas input').value, d.paginas)
$('#documento-paginas input').oninput = () => pintarDocumento()
$('#documento-paginas input').onkeydown = (e) => { if (e.key === 'Enter' && !$('#documento-btn').disabled) $('#documento-btn').click() }

/** Una lámina de la red como JPEG con su medida. `us`: sus tamaños, de mayor a menor. */
async function hojaDe(us, signal, num) {
  let motivo
  for (const u of us) {
    for (let intento = 0; intento < 2; intento++) {
      try {
        const r = await fetch(u, { signal, headers: { accept: 'image/jpeg' } })
        if (!r.ok) { motivo = new Error(`la lámina ${num} no responde (${r.status})`); if (r.status < 500 && r.status !== 429) break; await new Promise((x) => setTimeout(x, 400)); continue }
        const b = await r.blob(), bytes = new Uint8Array(await b.arrayBuffer()), m = CAPTURA.medirJpeg(bytes)
        if (m?.colores === 3) return { ancho: m.ancho, alto: m.alto, dpr: 2, jpeg: new Blob([bytes], { type: 'image/jpeg' }), num }
        const i = await createImageBitmap(b), c = new OffscreenCanvas(i.width, i.height), x = c.getContext('2d') // WebP, gris o CMYK: se pasa a un JPEG corriente
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); i.close()
        return { ancho: c.width, alto: c.height, dpr: 2, jpeg: await c.convertToBlob({ type: 'image/jpeg', quality: 0.92 }), num }
      } catch (e) { if (signal.aborted) throw e; motivo = e }
    }
  }
  throw motivo
}
/** Las páginas o láminas de un documento que hay que armar: { hojas, tapadas }. */
async function juntarHojas(d, cuales, p, tab, soloTexto) {
  const corte = new AbortController()
  $('#btn-cancelar').hidden = false
  $('#btn-cancelar').onclick = () => corte.abort()
  try {
    if (d.modo === 'paginas') return await CAPTURA.hojas(tab || await pestana(), DOCUMENTOS.HOJA, { cuales, soloTexto, sigue: () => !corte.signal.aborted, avisar: (n, de) => p.avance(0, 0, n, de) })
    const hojas = Array(cuales.length)
    let siguiente = 0, hechas = 0
    const uno = async () => { while (siguiente < hojas.length) { const n = siguiente++; hojas[n] = await hojaDe(d.laminas[cuales[n]], corte.signal, cuales[n] + 1); p.avance(0, 0, ++hechas, hojas.length) } }
    await Promise.all(Array.from({ length: 24 }, uno)).catch((e) => { if (!corte.signal.aborted) corte.abort(); else if (e.name === 'AbortError') throw new Error('cancelada'); throw e })
    return { hojas, tapadas: 0 }
  } finally { $('#btn-cancelar').hidden = true }
}
/** El texto de una página en su orden: de arriba abajo y, en la misma línea, de izquierda a derecha. */
function textoDe({ texto = [] }) {
  const lineas = []
  for (const t of [...texto].sort((a, b) => a.y - b.y)) { const l = lineas.at(-1); l && t.y - l.y < Math.min(l.h, t.h) * 0.6 ? l.xs.push(t) : lineas.push({ y: t.y, h: t.h, xs: [t] }) }
  return lineas.map((l) => l.xs.sort((a, b) => a.x - b.x).map((t) => t.t).join(' ')).join('\n')
}
/** Un documento armado en el formato pedido: { blob, tapadas }. */
async function armar(d, ext, cuales, p, tab) {
  const { hojas, tapadas } = await juntarHojas(d, cuales, p, tab, ext === 'txt'), cifras = String(d.paginas).length
  if (ext === 'pdf') return { blob: await CAPTURA.pdf(hojas), tapadas }
  if (ext === 'txt') {
    const t = hojas.map((h) => `— ${h.num} —\n${textoDe(h)}`).join('\n\n')
    if (!hojas.some((h) => h.texto?.length)) throw new Error('estas páginas son imágenes, sin texto que copiar: elige PDF')
    return { blob: new Blob([t], { type: 'text/plain' }), tapadas }
  }
  for (const h of hojas) h.crc = ZIP.crc32(0, new Uint8Array(await h.jpeg.arrayBuffer()))
  if (ext === 'pptx') return { blob: PPTX.crear(hojas, d.nombre), tapadas }
  return { blob: ZIP.crear(hojas.map((h) => ({ nombre: `${String(h.num).padStart(Math.max(2, cifras), '0')}.jpg`, crc: h.crc, datos: h.jpeg }))), tapadas }
}
const notaTapadas = (n) => (n ? ` ${n === 1 ? '1 página que el sitio tapa quedó' : `${n} páginas que el sitio tapa quedaron`} fuera.` : '')
/** Baja un documento, armado o tal cual, y devuelve la frase del final. Lanza el motivo si no se pudo. */
async function traerDocumento(d, { ext, direcciones, cuales, p, host, tab }) {
  const carpeta = `Serapeo/${host.replace(/^www\./, '') || 'documentos'}`
  let url, nombre, nota = ''
  if (d.modo) {
    const r = await armar(d, ext, cuales, p, tab)
    url = URL.createObjectURL(r.blob)
    nombre = DOCUMENTOS.nombreFinal(cuales.length < d.paginas ? `${d.nombre} (${cuales.length} de ${d.paginas})` : d.nombre, '', ext, M.limpio)
    nota = notaTapadas(r.tapadas)
  } else {
    const r = await DOCUMENTOS.comprobar(direcciones, (u) => M.esRedLocal(u, host))
    url = r.url; nombre = DOCUMENTOS.nombreFinal(r.nombre || d.nombre, r.mime, r.nombre ? '' : ext, M.limpio)
  }
  try {
    const f = await seguir(await guardar(url, `${carpeta}/${nombre}`), p)
    if (f.state !== 'complete') throw new Error(f.error || 'interrumpida')
    return `Guardado en Descargas/${carpeta}/${f.filename.split(/[\\/]/).pop()}.${nota}`
  } finally { if (d.modo) URL.revokeObjectURL(url) }
}
async function bajarDocumento(d, pedido) {
  if (bajando || enMarcha || !d) return
  if (d.base && !d.paginas && !(d = await contarPaginas(d))) return estado('No se pudieron contar las páginas: repite en un momento.')
  const [ext, direcciones] = d.formatos.find(([x]) => x && x === pedido) || formatoElegido(d), cuales = d.modo && paginasPedidas(d)
  if (d.modo && !cuales) return estado(`Escribe páginas entre 1 y ${d.paginas}, como 1-5, 8.`)
  bajando = true
  const p = barra([{ tipo: 'documento', ext, url: d.clave, nombre: d.nombre, sitio: d.sitio }], 'Descargando documento')
  let texto, ok = true
  $('#documento-btn').disabled = true
  try { texto = await traerDocumento(d, { ext, direcciones, cuales, p, host: datos.host }) } catch (e) { ok = false; texto = e.message === 'cancelada' ? 'Descarga cancelada.' : `No se pudo descargar: ${e.message}.` } finally { bajando = false }
  p.fin(ok, texto)
  estado(texto)
  if (datos) pintarDocumento()
}
/** Un documento por su enlace, sin tenerlo abierto. SlideShare se lee de su HTML; Scribd carga sus páginas al verlas, así que se abre un momento y se cierra. */
async function porEnlace(u, p) {
  const host = new URL(u).hostname, sin = DOCUMENTOS.deEnlace(u)
  if (!sin.modo) { const [ext, direcciones] = formatoElegido(sin); return traerDocumento(sin, { ext, direcciones, p, host }) }
  let d = null, tab = null
  if (sin.modo !== 'paginas') d = await fetch(u, { credentials: 'include', signal: AbortSignal.timeout(20000) }).then(async (r) => (r.ok ? DOCUMENTOS.deHtml(u, await r.text()) : null)).catch(() => null)
  const antes = d ? null : (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0]
  try {
    if (!d) {
      tab = await chrome.tabs.create({ url: u, active: true })
      let lista = 0 // cuándo terminó de cargar: si 6 s después no hay documento, no lo habrá
      for (const t = Date.now(); !d && Date.now() - t < 20000 && !(lista && Date.now() - lista > 6000);) {
        await new Promise((r) => setTimeout(r, 200))
        if (!lista && (await chrome.tabs.get(tab.id)).status === 'complete') lista = Date.now()
        const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['medios.js', 'documentos.js'] }).then(() => chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => (document.readyState === 'loading' ? null : DOCUMENTOS.abierto()) })).catch(() => [])
        d = r?.result
      }
      if (!d) throw new Error('la página no enseña ningún documento')
      tab = await chrome.tabs.get(tab.id)
    }
    if (d.base && !d.paginas) d = await contarPaginas(d)
    if (!d) throw new Error('no se pudieron contar sus páginas')
    const [ext, direcciones] = formatoElegido(d)
    return await traerDocumento(d, { ext, direcciones, cuales: d.modo && DOCUMENTOS.rango('', d.paginas), p, host, tab })
  } finally { if (tab) { await chrome.tabs.remove(tab.id).catch(() => {}); if (antes) await chrome.tabs.update(antes.id, { active: true }).catch(() => {}) } }
}
/** El botón de la página pide aquí lo que hay que armar: el fondo no puede. */
async function atenderPedido() {
  const { documentoPedido: x } = await chrome.storage.session.get('documentoPedido')
  if (!x || Date.now() - x.cuando > 20000 || x.tab !== (await pestana())?.id) return
  await chrome.storage.session.remove('documentoPedido')
  for (let n = 0; n < 40 && datos?.documento?.clave !== x.clave; n++) await new Promise((r) => setTimeout(r, 150))
  if (datos?.documento?.clave === x.clave) bajarDocumento(datos.documento, x.ext)
}
chrome.storage.session.onChanged.addListener((c) => { if (c.documentoPedido?.newValue) atenderPedido() })
atenderPedido()

const pintarEnlaces = () => {
  const n = M.enlaces($('#enlaces-txt').value).length
  $('#enlaces-btn').disabled = !n || bajando
  $('#enlaces-btn').textContent = n ? `Descargar ${n} enlace${n === 1 ? '' : 's'}` : 'Descargar enlaces'
}
$('#enlaces-txt').oninput = pintarEnlaces
$('#btn-enlaces').onclick = () => {
  const abrir = $('#enlaces').hidden
  $('#enlaces').hidden = !abrir
  $('#btn-enlaces').setAttribute('aria-expanded', abrir)
  if (abrir) { $('#enlaces-txt').focus(); pintarEnlaces() }
}
$('#enlaces').onsubmit = async (e) => {
  e.preventDefault()
  const enlaces = M.enlaces($('#enlaces-txt').value)
  if (!enlaces.length || bajando) return
  $('#enlaces-btn').disabled = true
  $('#enlaces-txt').readOnly = true
  // Quedan solo los que fallaron: pulsar otra vez los reintenta.
  try { $('#enlaces-txt').value = (await bajarEnlaces(enlaces)).join('\n') } finally { $('#enlaces-txt').readOnly = false; pintarEnlaces() }
}

// Fichas o cuadrícula; se recuerda.
function formar(cuadricula) {
  $('#lista').classList.toggle('fichas', !cuadricula)
  $('#btn-forma').setAttribute('aria-pressed', cuadricula)
  localStorage.cuadricula = cuadricula ? 1 : ''
}
$('#btn-forma').onclick = () => formar($('#lista').classList.contains('fichas'))
formar(!!localStorage.cuadricula)

function filtrar(f) {
  filtro = f
  tope = 240
  for (const x of $('#filtros').children) { x.classList.toggle('is-active', x.dataset.f === f); x.setAttribute('aria-pressed', x.dataset.f === f) }
  pintar()
  if (f === 'documento') identificar() // cuánto pesa cada uno
}
$('#filtros').onclick = (e) => {
  const b = e.target.closest('button[data-f]')
  if (b && datos) filtrar(b.dataset.f)
}

// ── Formatos, orden, fecha y elección ──
const NOMBRE_FORMATO = { '': 'Sin identificar', otro: 'Otros' }
function pintarFormatos() {
  const cuenta = new Map()
  for (const i of candidatos()) cuenta.set(formatoDe(i), (cuenta.get(formatoDe(i)) || 0) + 1)
  for (const f of formatos) if (!cuenta.has(f)) cuenta.set(f, 0)
  $('#formatos').hidden = filtro === 'elegidos' || (cuenta.size < 2 && !formatos.size)
  $('#formatos').replaceChildren(...[...cuenta].sort((a, b) => b[1] - a[1]).map(([f, n]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: NOMBRE_FORMATO[f] ?? f.toUpperCase() })
    b.append(Object.assign(document.createElement('span'), { textContent: n }))
    b.dataset.formato = f
    b.setAttribute('aria-pressed', formatos.has(f))
    b.onclick = () => { formatos.has(f) ? formatos.delete(f) : formatos.add(f); pintar(); $(`#formatos [data-formato="${f}"]`)?.focus() }
    return b
  }))
}

/** Pregunta al servidor el tipo de lo que no trae extensión (cdn.cosmos.so/<id>), de seis en seis. */
let identificando = 0
async function identificar() {
  // También el original de lo que está a la vista: su ficha dice cuánto más grande es.
  const mio = ++identificando, conOriginal = datos.items.filter((i) => enPantalla(i) && i.tipo === 'imagen' && (i.respaldos?.length || (i.vista && i.vista !== i.url)) && !conocidos.has(i.url)).slice(0, 40)
  // Los de Google se generan al pedirlos: preguntarles el peso haría trabajar al servidor para nada.
  const sinPeso = filtro === 'documento' ? datos.items.filter((i) => i.tipo === 'documento' && !conocidos.has(i.url) && !/^Google/.test(i.sitio)).slice(0, 60) : []
  const cola = [...new Set([...conOriginal, ...sinPeso, ...datos.items.filter((i) => !i.stream && !formatoDe(i))])]
  if (!cola.length) return
  let pintado = Date.now()
  const uno = async () => {
    for (let i; (i = cola.shift()) && mio === identificando;) {
      if (!conocidos.has(i.url)) conocidos.set(i.url, i.tipo === 'documento' ? await DOCUMENTOS.comprobar(fuentes(i), (u) => M.esRedLocal(u, datos.host)).catch(() => null) : conOriginal.includes(i) ? await M.mirarOriginal(fuentes(i)) : await M.disponible([i.url, ...(i.respaldos || [])]))
      if (Date.now() - pintado > 900 && datos) { pintado = Date.now(); pintarFormatos() }
    }
  }
  await Promise.all(Array.from({ length: 6 }, uno))
  if (mio === identificando && datos) pintar()
}

const ORDENES = [
  ['pagina', 'Orden de la página'], ['vistas', 'Más vistas'], ['likes', 'Más likes'], ['comentarios', 'Más comentados'], ['compartidos', 'Más compartidos'],
  ['guardados', 'Más guardados'], ['destacados', 'Por encima de lo normal'], ['recientes', 'Más recientes'], ['antiguos', 'Más antiguos'], ['largos', 'Más largos'], ['cortos', 'Más cortos'], ['tamano', 'Más grandes'],
]
const CAMPO = { recientes: 'fecha', antiguos: 'fecha', destacados: 'destaca', largos: 'duracion', cortos: 'duracion', tamano: 'ancho' }
const FECHAS = [[0, 'Cualquier fecha'], [1, 'Últimas 24 horas'], [7, 'Últimos 7 días'], [30, 'Últimos 30 días'], [365, 'Último año']]
const TRAMOS = [[null, 'Cualquier duración'], [[0, 15], 'Hasta 15 s'], [[15, 30], 'De 15 a 30 s'], [[30, 60], 'De 30 a 60 s'], [[60, 180], 'De 1 a 3 min'], [[180, 600], 'De 3 a 10 min'], [[600, Infinity], 'Más de 10 min']]
const CARGAS = [50, 100, 200, 500]
const SIN_DURACION = () => (/instagram\.com$/.test(datos.host) ? 'Instagram no da la duración en esta pestaña. Carga antes las Publicaciones del perfil y vuelve.' : 'Esta página no da la duración de sus vídeos.')
const CALIDADES = [['max', 'Máxima'], ['2160', '4K'], ['1440', '1440p'], ['1080', '1080p'], ['720', '720p'], ['480', '480p'], ['360', '360p'], ['audio', 'Solo audio']]
const corta = new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 1 })
const dia = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: '2-digit' })

/** El dato por el que se está ordenando, escrito en la tarjeta. */
function datoDe(i) {
  const v = i[CAMPO[orden] || orden]
  if (!v || orden === 'pagina' || orden === 'tamano') return ''
  if (orden === 'destacados') return `×${v.toFixed(1).replace('.', ',')}`
  if (CAMPO[orden] === 'duracion') return duracion(v)
  if (CAMPO[orden] === 'fecha') return dia.format(v)
  return corta.format(v)
}

/** Las tarjetas se reaprovechan: mientras la página sigue cargando, el panel no parpadea. */
const fichas = new Map()
function ficha(i) {
  const firma = [i.url, formatoDe(i), conocidos.get(i.url)?.peso, conocidos.get(i.url)?.ancho, i.poster, i.ancho, i.duracion, datoDe(i), hechoDe(i)].join('|'), antes = fichas.get(i.url)
  if (antes?.firma === firma) { antes.t.querySelector('.check').checked = elegidos.has(i.url); return antes.t }
  const t = tarjeta(i)
  fichas.set(i.url, { firma, t })
  if (fichas.size > 6000) fichas.clear()
  return t
}

function pintarControles() {
  $('#btn-orden').textContent = orden === 'pagina' ? 'Orden' : ORDENES.find(([k]) => k === orden)[1]
  $('#btn-fecha').textContent = dias ? FECHAS.find(([d]) => d === dias)[1] : 'Fecha'
  $('#btn-umbral').textContent = umbral ? textoUmbral(umbral) : 'Vistas'
  $('#btn-umbral').classList.toggle('is-on', !!umbral)
  $('#btn-tramo').textContent = tramo ? TRAMOS.find(([t]) => t === tramo)[1] : 'Duración'
  $('#btn-tramo').classList.toggle('is-on', !!tramo)
  $('#btn-orden').classList.toggle('is-on', orden !== 'pagina')
  $('#btn-fecha').classList.toggle('is-on', !!dias)
  const activos = (orden !== 'pagina') + !!dias + !!umbral + !!tramo + formatos.size
  $('#btn-afinar').textContent = activos ? `Filtrar · ${activos}` : 'Filtrar'
  $('#btn-afinar').classList.toggle('is-on', !!activos)
  $('#calidad').textContent = CALIDADES.find(([q]) => q === calidad)?.[1] || 'Máxima'
  // Las fotos, los GIF y los documentos ya salen en su original: ahí se elige cómo se guardan.
  const conVideo = filtro === 'elegidos' ? datos.items.some((i) => i.tipo === 'video' && elegidos.has(i.url)) : !['imagen', 'gif', 'documento'].includes(filtro)
  $('#calidad').hidden = !conVideo
  $('#entrega').hidden = conVideo
  $('#entrega').textContent = entrega === 'sueltos' ? 'Sueltos' : 'En un ZIP'
  $('#btn-recorrer').hidden = filtro === 'elegidos'
  $('#btn-recorrer').textContent = datos.recorriendo ? `Parar · ${datos.cuantas}` : 'Cargar más'
  $('#btn-recorrer').classList.toggle('desplegar', !datos.recorriendo)
  $('#btn-recorrer').classList.toggle('is-on', !!datos.recorriendo)
}

// Orden, fecha, vistas, duración y formatos, a un paso: el botón dice cuántos hay puestos y se recuerda si estaba abierto.
function afinar(abrir) {
  $('#afinar').hidden = !abrir
  $('#btn-afinar').setAttribute('aria-expanded', abrir)
  localStorage.afinar = abrir ? 1 : ''
}
$('#btn-afinar').onclick = () => afinar($('#afinar').hidden)
afinar(!!localStorage.afinar)

$('#ajuste-motor').hidden = M.tienda
$('#btn-motor').onclick = () => MOTOR.abrir()
$('#iconos').addEventListener('toggle', async (e) => {
  if (e.newState === 'open' && !M.tienda) $('#motor-estado').textContent = await MOTOR.probar() ? 'Instalado y funcionando.' : 'Sin instalar: hace falta para la mayoría de los vídeos.'
})

// Iconos sobre la página: el ajuste se guarda y flotante.js lo aplica al momento en todas las pestañas.
const ajuste = $('#iconos')
function pintarIconos(valor) {
  const a = M.ajusteIconos(valor)
  ajuste.elements.donde.value = a.donde
  for (const k of ['guardar', 'transcribir', 'descargar', 'documentos']) ajuste.elements[k].checked = a[k]
  $('#iconos-cuales').disabled = a.donde === 'nunca'
}
ajuste.onsubmit = (e) => e.preventDefault()
ajuste.onchange = () => {
  const { donde, guardar, transcribir, descargar, documentos } = ajuste.elements
  const iconos = { donde: donde.value, guardar: guardar.checked, transcribir: transcribir.checked, descargar: descargar.checked, documentos: documentos.checked }
  pintarIconos(iconos)
  chrome.storage.local.set({ iconos, nombres: ajuste.elements.nombres.value, porAutor: ajuste.elements.porAutor.checked, sinAdultos: ajuste.elements.sinAdultos.checked, adelanto: ajuste.elements.adelanto.checked })
}
const pintarAutor = (v) => { porAutor = v !== false; ajuste.elements.porAutor.checked = porAutor }
const ajustesLeidos = M.seguirAdultos(() => { ajuste.elements.sinAdultos.checked = M.sinAdultos; escanear(true) })
// De fábrica, activado; en la edición de la tienda se elige: gasta datos en vídeos que quizá no se bajen.
const pintarAdelanto = (v) => { adelanto = v ?? !M.tienda; ajuste.elements.adelanto.checked = adelanto; escanear(true) }
const pintarNombres = (v) => { nombres = v === 'titulo' ? 'titulo' : 'url'; ajuste.elements.nombres.value = nombres }
chrome.storage.local.get(['iconos', 'nombres', 'porAutor', 'adelanto']).then((r) => { pintarAdelanto(r.adelanto); pintarIconos(r.iconos); pintarNombres(r.nombres); pintarAutor(r.porAutor) })
chrome.storage.onChanged.addListener((c, zona) => {
  if (zona === 'local' && c.iconos) pintarIconos(c.iconos.newValue)
  if (zona === 'local' && c.nombres) pintarNombres(c.nombres.newValue)
  if (zona === 'local' && c.adelanto) pintarAdelanto(c.adelanto.newValue)
  if (zona === 'local' && c.porAutor) pintarAutor(c.porAutor.newValue)
})

const menu = $('#menu')
let dueno = null
for (const m of [menu, $('#guardar'), $('#umbral')]) m.addEventListener('toggle', (e) => { if (e.newState === 'closed') dueno?.setAttribute('aria-expanded', 'false') })
menu.onkeydown = (e) => {
  const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key], bs = [...menu.querySelectorAll('button:not(:disabled)')]
  if (paso) { e.preventDefault(); bs[(bs.indexOf(document.activeElement) + paso + bs.length) % bs.length]?.focus() }
}
/** Abre un menú pegado a su botón, debajo o encima según quepa. */
function abrirMenu(menu, boton) {
  dueno = boton
  menu.showPopover({ source: boton })
  boton.setAttribute('aria-expanded', 'true')
  const r = boton.getBoundingClientRect(), alto = menu.offsetHeight
  menu.style.left = `${Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8))}px`
  menu.style.top = `${r.bottom + alto + 8 < innerHeight ? r.bottom + 4 : Math.max(8, r.top - alto - 4)}px`
}
/** Menú propio, el mismo para todos. opciones: [clave, texto, activo, inerte] */
function desplegar(boton, opciones, elegir) {
  menu.replaceChildren(...opciones.map(([clave, texto, activo, inerte]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: texto, disabled: !!inerte })
    b.dataset.v = clave
    if (activo) b.setAttribute('aria-current', 'true')
    b.onclick = () => { menu.hidePopover(); boton.focus(); elegir(clave) }
    return b
  }))
  abrirMenu(menu, boton)
  ;(menu.querySelector('[aria-current]') || menu.querySelector('button:not(:disabled)'))?.focus()
}
const hay = (campo) => datos.items.some((i) => i[campo])

function elegir(que) {
  if (filtro === 'elegidos') filtro = previo
  tocado = true
  elegidos.clear()
  const poner = (xs) => xs.forEach((i) => elegidos.add(i.url))
  if (que === 'foco') { orden = 'pagina'; formatos.clear(); dias = 0; umbral = null; tramo = null; soloNuevas = false; poner(datos.items.filter((i) => i.foco)); return filtrar('pantalla') }
  if (/^\d+$/.test(que)) poner(visibles().slice(0, que))
  else if (que !== 'nada') { filtro = que; poner(visibles()) }
  filtrar(filtro)
}
/** Todo lo de la pestaña, con sus filtros. Se suma a lo elegido en las otras; si ya estaba todo, lo quita. */
function elegirTodo() {
  if (!datos) return
  const xs = visibles(), quitar = xs.every((i) => elegidos.has(i.url))
  tocado = true
  for (const i of xs) quitar ? elegidos.delete(i.url) : elegidos.add(i.url)
  pintar()
}
$('#btn-todos').onclick = elegirTodo
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'a' || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.target.closest('input:not([type="checkbox"], [type="radio"]), textarea, [popover]')) return
  e.preventDefault()
  elegirTodo()
})
$('#btn-elegir').onclick = (e) => datos && desplegar(e.currentTarget, [
  ['foco', 'Lo abierto', false, !datos.items.some((i) => i.foco)], ['todo', 'Todo'], ['imagen', 'Fotos'], ['video', 'Vídeos'], ['documento', 'Documentos', false, !datos.items.some((i) => i.tipo === 'documento')],
  ['10', 'Los 10 primeros'], ['50', 'Los 50 primeros'], ['nada', 'Nada'],
], elegir)
$('#btn-orden').onclick = (e) => datos && desplegar(e.currentTarget, ORDENES.map(([k, t]) => [k, t, k === orden, k !== 'pagina' && !hay(CAMPO[k] || k)]), (k) => {
  orden = k; tope = 240
  filtrar(k !== 'pagina' && filtro === 'pantalla' ? 'todo' : filtro)
})
$('#btn-fecha').onclick = (e) => datos && desplegar(e.currentTarget, FECHAS.map(([d, t]) => [d, t, d === dias, d && !hay('fecha')]), (d) => {
  dias = d
  filtrar(d && filtro === 'pantalla' ? 'todo' : filtro)
})
$('#btn-tramo').onclick = (e) => datos && desplegar(e.currentTarget, [
  ...TRAMOS.map(([t, texto], n) => [n, texto, t === tramo, t && !hay('duracion')]), ...(hay('duracion') ? [] : [['', SIN_DURACION(), false, true]]),
], (n) => {
  tramo = TRAMOS[n][0]
  filtrar(tramo && filtro === 'pantalla' ? 'todo' : filtro)
})
// ── La página entera: una captura, o todo su contenido ──
let capturando = false, enMarcha = false // tras «Parar», sigue en marcha hasta que suelta la página
async function capturar(formato) {
  if (enMarcha) { capturando = false; return estado('Parando la captura…') }
  capturando = enMarcha = true
  pintarCaptura()
  try {
    const tab = await pestana(), carpeta = `Serapeo/${datos.host.replace(/^www\./, '') || 'pagina'}`, base = nombrePagina(datos)
    const { fotos, huecos } = await CAPTURA.pagina(tab, { formato, sigue: () => capturando, avisar: (n, de) => estado(`Capturando la página: ${n + 1} de ${de}. No cambies de pestaña.`) })
    for (const [n, f] of fotos.entries()) {
      const url = URL.createObjectURL(f)
      try {
        const d = await seguir(await guardar(url, `${carpeta}/${base}${fotos.length > 1 ? `-${n + 1}` : ''}.${formato}`))
        if (d.state !== 'complete') throw new Error(d.error || 'interrumpida')
      } finally { URL.revokeObjectURL(url) }
    }
    estado(`${fotos.length > 1 ? `Página muy larga: ${fotos.length} capturas guardadas` : 'Captura guardada'} en Descargas/${carpeta}.${huecos.length ? ' Lo que Chrome no pudo fotografiar está señalado en ella.' : ''}`)
  } catch (e) { estado(e.message === 'cancelada' ? 'Captura cancelada.' : `No se pudo capturar: ${e.message}.`) } finally { capturando = enMarcha = false; pintarCaptura() }
}
function pintarCaptura() {
  $('#btn-capturar').textContent = enMarcha ? 'Parar' : 'Capturar'
  $('#btn-capturar').classList.toggle('desplegar', !enMarcha)
}
$('#btn-capturar').onclick = (e) => enMarcha ? capturar() : datos && desplegar(e.currentTarget, [
  ['png', 'Página entera en PNG'], ['jpg', 'Página entera en JPG'], ['pdf', 'Página entera en PDF'], ['sitio', 'Sitio entero, con sus archivos'],
], (v) => (v === 'sitio' ? chrome.tabs.create({ url: `sitio.html?url=${encodeURIComponent(datos.pagina)}` }) : capturar(v)))
const UMBRALES = [null, { vistas: 1e4 }, { vistas: 1e5 }, { vistas: 1e6 }, { veces: 2 }, { veces: 3 }, { veces: 10 }]
const textoUmbral = (u) => (u.veces ? `×${u.veces} lo normal` : `≥ ${corta.format(u.vistas)}`)
function ponerUmbral(u) {
  $('#umbral').hidePopover()
  umbral = u
  filtrar(u && filtro === 'pantalla' ? 'todo' : filtro)
}
$('#btn-umbral').onclick = (e) => {
  if (!datos) return
  $('#umbral-opciones').replaceChildren(...UMBRALES.map((u) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: !u ? 'Cualquier cifra' : u.veces ? `${u.veces} veces lo normal en la cuenta` : `Más de ${corta.format(u.vistas)} vistas`, disabled: !!u && !hay(u.veces ? 'destaca' : 'vistas') })
    if (JSON.stringify(u) === JSON.stringify(umbral)) b.setAttribute('aria-current', 'true')
    b.onclick = () => ponerUmbral(u)
    return b
  }))
  abrirMenu($('#umbral'), e.currentTarget)
}
$('#umbral').onsubmit = (e) => {
  e.preventDefault()
  const vistas = M.numero($('#umbral-otro').value)
  if (!vistas) { $('#umbral').hidePopover(); return estado('Escribe un número: 250000, 250 mil o 1,5 M.') }
  $('#umbral-otro').value = ''
  ponerUmbral({ vistas })
}
$('#calidad').onclick = (e) => desplegar(e.currentTarget, CALIDADES.map(([q, t]) => [q, t, q === calidad]), (q) => { localStorage.calidad = calidad = q; if (datos) { pintarControles(); escanear(true) } })
$('#entrega').onclick = (e) => desplegar(e.currentTarget, [['zip', 'Todo en un ZIP', entrega === 'zip'], ['sueltos', 'Sueltos, sin comprimir', entrega === 'sueltos']], (v) => { localStorage.entrega = entrega = v; if (datos) pintarControles() })

// ── Lo elegido: verlo, quitarlo o guardarlo en una carpeta ──
$('#btn-ver').onclick = () => {
  if (filtro === 'elegidos') return filtrar(previo)
  previo = filtro
  filtrar('elegidos')
}
$('#btn-quitar').onclick = () => elegir('nada')
async function pedirFondo(m) {
  const r = await chrome.runtime.sendMessage(m)
  if (!r || r.error) throw new Error(r?.error || 'cierra y abre el panel')
  return r
}
let guardando = false
/** Lo guardado sale de la elección, listo para elegir lo de la carpeta siguiente; lo que falla se queda. */
async function guardarElegidos(carpeta) {
  if (guardando) return
  guardando = $('#btn-guardar').disabled = true
  try {
    const { pagina, titulo } = datos, lista = datos.items.filter((i) => elegidos.has(i.url)), total = lista.length
    const antes = new Set(Object.values(await chrome.storage.local.get()).filter((r) => r?.medio && r.carpeta === carpeta).flatMap((r) => [r.medio, r.huella]))
    let nuevos = 0, repetidos = 0, fallos = 0
    const uno = async () => {
      for (let i; (i = lista.shift());) {
        try {
          if (antes.has(i.url) || antes.has(M.huella(i) || i.url)) repetidos++
          else { await pedirFondo({ serapeo: 'guardar-elegido', medio: i, pagina, titulo, carpeta }); nuevos++ }
          elegidos.delete(i.url)
        } catch { fallos++ }
        estado(`Guardando ${nuevos + repetidos + fallos} de ${total}…`)
      }
    }
    await Promise.all(Array.from({ length: 6 }, uno))
    tocado = true
    estado([`${nuevos === 1 ? '1 guardado' : `${nuevos} guardados`} en «${carpeta}».`, repetidos && `${repetidos} ya ${repetidos === 1 ? 'estaba' : 'estaban'}.`, fallos && `${fallos} no se ${fallos === 1 ? 'pudo' : 'pudieron'} guardar.`].filter(Boolean).join(' '))
    if (datos) pintar()
  } catch (e) { estado(`No se pudo guardar: ${e.message}`) } finally { guardando = $('#btn-guardar').disabled = false }
}
$('#btn-guardar').onclick = async (e) => {
  const boton = e.currentTarget, { carpetas = ['General'] } = await chrome.storage.local.get('carpetas')
  $('#guardar-carpetas').replaceChildren(...carpetas.map((c) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: c })
    b.onclick = () => { $('#guardar').hidePopover(); guardarElegidos(c) }
    return b
  }))
  abrirMenu($('#guardar'), boton)
  $('#guardar-carpetas button').focus()
}
$('#guardar').onsubmit = async (e) => {
  e.preventDefault()
  const nombre = $('#guardar-nueva').value.trim().normalize('NFC')
  $('#guardar').hidePopover()
  try { await pedirFondo({ serapeo: 'crear', nombre }) } catch (error) { return estado(error.message) }
  $('#guardar-nueva').value = ''
  guardarElegidos(nombre)
}

$('#lista').addEventListener('scroll', pintarInicio, { passive: true })
$('#btn-inicio').onclick = async () => {
  $('#lista').scrollTo({ top: 0 })
  await chrome.scripting.executeScript({ target: { tabId: (await pestana()).id }, func: () => COSECHA.inicio() }).catch(() => {})
  escanear()
}

/** La página baja sola y el panel va sumando lo que aparece. Sin esperar el final: puede durar minutos. */
async function recorrer(o) {
  await chrome.scripting.executeScript({ target: { tabId: (await pestana()).id }, func: (o) => { o ? void COSECHA.recorrer(o) : void COSECHA.parar() }, args: [o] }).catch(() => {})
  setTimeout(leer, 300)
}
$('#btn-recorrer').onclick = (e) => {
  if (datos.recorriendo) return recorrer(null)
  if (enMarcha) return estado('Espera a que termine la captura: cargar más movería la página.')
  desplegar(e.currentTarget, [
    ...CARGAS.map((n) => [n, `Últimas ${n}`, false, datos.cuantas >= n]),
    ...(dias && hay('fecha') ? [['fecha', FECHAS.find(([d]) => d === dias)[1]]] : []),
    ['todo', 'Toda la página'],
  ], (v) => {
    if (filtro === 'pantalla') filtrar('todo')
    recorrer(v === 'todo' ? {} : v === 'fecha' ? { desde: Date.now() - dias * 864e5 } : { hasta: v })
  })
}
new IntersectionObserver(([e]) => { if (e.isIntersecting && datos && visibles().length > tope) { tope += 240; pintar() } }, { root: $('#lista'), rootMargin: '600px' }).observe($('#mas'))

$('#btn-bajar').onclick = () => {
  const lista = M.clasificar(elegidos.size ? datos.items.filter((i) => elegidos.has(i.url)) : visibles(), orden)
  const cifras = Math.max(3, String(lista.length).length)
  bajar(lista.map((i, n) => (orden === 'pagina' ? i : { ...i, puesto: `${String(n + 1).padStart(cifras, '0')}-` })))
}
$('#btn-leer').onclick = () => escanear(true)

chrome.tabs.onActivated.addListener(() => escanear())
chrome.tabs.onUpdated.addListener((id, cambio, tab) => {
  if ((FIJA ? id === FIJA : tab.active) && (cambio.url || cambio.status === 'complete')) escanear()
})
// Al volver al panel se relee: refleja lo que se ve en ese momento (reel o foto del carrusel actual).
document.addEventListener('pointerenter', () => { if (Date.now() - ultimo > 1000) escanear() })
window.addEventListener('focus', () => escanear())
// El vídeo empezó a sonar después de leer la página: aparece solo.
chrome.storage.session.onChanged.addListener((c) => { if (datos && c[datos.clave] && !datos.listas.length) escanear() })

escanear(true)
