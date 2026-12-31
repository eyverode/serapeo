const $ = (selector) => document.querySelector(selector)
const TIPOS = { imagen: 'Imagen', gif: 'GIF', video: 'Vídeo', audio: 'Audio', texto: 'Texto', documento: 'Documento', archivo: 'Archivo' }
const urlsDeVista = new Set()
const medida = new Intl.NumberFormat('es', { style: 'unit', unit: 'megabyte', maximumFractionDigits: 2 })
const videosVisibles = new IntersectionObserver((entradas, observador) => {
  for (const { isIntersecting, target } of entradas) {
    if (isIntersecting) {
      observador.unobserve(target)
      target.src = target.dataset.src
    }
  }
})
const ORDENES = { '': 'Últimos guardados', vistas: 'Más vistas', likes: 'Más likes', comentarios: 'Más comentados', compartidos: 'Más compartidos', guardados: 'Más guardados', destaca: 'Por encima de lo normal', publicado: 'Publicado hace menos' }
const CIFRAS = { vistas: ['vista', 'vistas'], likes: ['like', 'likes'], comentarios: ['comentario', 'comentarios'], compartidos: ['compartido', 'compartidos'], guardados: ['guardado', 'guardados'] }
const corta = new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 1 })
const soloDia = new Intl.DateTimeFormat('es', { dateStyle: 'medium' })
let vista = null, revision = 0, modelo, tipo = '', orden = '', etiqueta = '', soloGanchos = false
const seleccion = new Set()
const menu = $('#menu')
let origenMenu
const fecha = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' })
const informar = (texto) => { $('#estado').textContent = texto }

async function pedir(serapeo, datos) {
  const r = await chrome.runtime.sendMessage({ serapeo, ...datos })
  if (!r || r.error) throw new Error(r?.error || 'Vuelve a cargar Serapeo e inténtalo de nuevo.')
  return r
}

function elemento(etiqueta, texto) {
  const el = document.createElement(etiqueta)
  el.textContent = texto || ''
  return el
}

function boton(texto, accion) {
  const b = elemento('button', texto)
  b.type = 'button'
  b.onclick = async () => {
    informar('')
    try { await accion() } catch (e) { informar(e.message) }
  }
  return b
}

function mostrarMenu(origen, opciones) {
  if (menu.matches(':popover-open')) {
    menu.hidePopover()
    if (origenMenu === origen) return
  }
  origenMenu?.setAttribute('aria-expanded', 'false')
  origenMenu = origen
  origen.setAttribute('aria-controls', menu.id)
  origen.setAttribute('aria-expanded', 'true')
  menu.replaceChildren(...opciones.map(([texto, accion, atributo]) => {
    const b = boton(texto, () => { menu.hidePopover(); return accion() })
    if (atributo === 'peligro') b.className = 'peligro'
    if (typeof atributo === 'boolean') b.setAttribute('aria-pressed', String(atributo))
    return b
  }))
  menu.showPopover()
  const r = origen.getBoundingClientRect()
  menu.style.left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + 'px'
  menu.style.top = Math.max(8, r.bottom + menu.offsetHeight < innerHeight - 8 ? r.bottom + 5 : r.top - menu.offsetHeight - 5) + 'px'
  menu.querySelector('button')?.focus({ preventScroll: true })
}
menu.addEventListener('toggle', (e) => {
  if (e.newState === 'closed') {
    origenMenu?.setAttribute('aria-expanded', 'false')
    if (document.activeElement === document.body) origenMenu?.focus({ preventScroll: true })
  }
})
menu.addEventListener('keydown', (e) => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const opciones = Array.from(menu.querySelectorAll('button'))
  const n = opciones.indexOf(document.activeElement)
  const siguiente = e.key === 'Home' ? 0 : e.key === 'End' ? opciones.length - 1 :
    (n + opciones.length + (e.key === 'ArrowDown' ? 1 : -1)) % opciones.length
  opciones[siguiente]?.focus()
})

function confirmar(titulo, detalle) {
  const dialogo = $('#confirmar')
  $('#confirmar-titulo').textContent = titulo
  $('#confirmar-detalle').textContent = detalle
  dialogo.returnValue = ''
  dialogo.showModal()
  return new Promise((resolver) => dialogo.addEventListener('close', () => resolver(dialogo.returnValue === 'aceptar'), { once: true }))
}

const otrasCarpetas = (carpeta) => modelo.carpetas.filter((c) => c !== carpeta)

async function mover(claves, nombre) {
  await pedir('mover', { claves, nombre })
  claves.forEach((clave) => seleccion.delete(clave))
  await leer(true)
  informar(claves.length === 1 ? 'Recurso movido a ' + nombre + '.' : claves.length + ' recursos movidos a ' + nombre + '.')
}

async function quitar(claves) {
  if (!await confirmar(claves.length === 1 ? '¿Quitar este recurso?' : '¿Quitar ' + claves.length + ' recursos?',
    'Las entradas se quitarán de Guardados. Los archivos descargados seguirán en tu equipo.')) return
  await pedir('eliminar', { claves })
  claves.forEach((clave) => seleccion.delete(clave))
  await leer(true)
  informar('Selección quitada de Guardados.')
}

/** Etiquetas y nota de un recurso, o etiquetas que se suman a varios. */
function anotarFicha(claves) {
  const r = claves.length === 1 ? modelo.items.find(([c]) => c === claves[0])[1] : null
  const campo = $('#ficha-etiquetas'), leidas = () => MEDIOS.etiquetas(campo.value.split(','))
  $('#ficha-titulo').textContent = r ? r.nombre : 'Etiquetar ' + claves.length + ' recursos'
  campo.value = (r?.etiquetas || []).join(', ')
  $('#ficha-nota').value = r?.nota || ''
  $('#ficha-con-nota').hidden = !r
  const usadas = todasLasEtiquetas().map((e) => {
    const b = boton(e, () => {
      const puestas = leidas(), sin = puestas.filter((x) => x.toLowerCase() !== e.toLowerCase())
      campo.value = (sin.length < puestas.length ? sin : [...puestas, e]).join(', ')
      marcar()
    })
    return b
  })
  const marcar = () => { const p = leidas().map((x) => x.toLowerCase()); for (const b of usadas) b.setAttribute('aria-pressed', p.includes(b.textContent.toLowerCase())) }
  campo.oninput = marcar
  marcar()
  $('#ficha-usadas').replaceChildren(...usadas)
  const dialogo = $('#ficha')
  dialogo.returnValue = ''
  dialogo.onclose = async () => {
    if (dialogo.returnValue !== 'aceptar') return
    try {
      await pedir('etiquetar', { claves, etiquetas: leidas(), ...(r ? { nota: $('#ficha-nota').value } : { sumar: true }) })
      await leer(true)
      informar(r ? 'Etiquetas y nota guardadas.' : claves.length + ' recursos etiquetados.')
    } catch (e) { informar(e.message) }
  }
  dialogo.showModal()
}
$('#ficha-cancelar').onclick = () => $('#ficha').close()
const todasLasEtiquetas = () => [...new Map(modelo.items.flatMap(([, r]) => r.etiquetas || []).map((e) => [e.toLowerCase(), e])).values()].sort((a, b) => a.localeCompare(b, 'es'))

const bajable = (clave) => { const r = modelo.items.find(([c]) => c === clave)?.[1]; return !!r?.marcador && r.tipo !== 'texto' }
/** La copia que se hizo al guardar, por si la web ya no da la imagen. */
async function bajarCopia(clave) {
  const r = modelo.items.find(([c]) => c === clave)[1]
  const local = ['imagen', 'gif'].includes(r.tipo) && await datosDeVista('readonly', (almacen) => almacen.get(clave))
  const blob = local?.media || local?.portada
  if (!blob) throw new Error('sin copia')
  const url = URL.createObjectURL(blob)
  setTimeout(() => URL.revokeObjectURL(url), 60000)
  await chrome.downloads.download({ url, conflictAction: 'uniquify',
    filename: `Serapeo/Biblioteca/${r.carpeta}/${MEDIOS.nombreArchivo('https://serapeo/' + encodeURIComponent(r.nombre), r.tipo, 1, blob.type)}` })
}
let bajando = false
async function descargar(claves) {
  const cola = claves.filter(bajable), total = cola.length, motivos = new Set()
  if (bajando || !total) return
  bajando = $('#descargar').disabled = true
  let hechos = 0, copias = 0, fallos = 0
  const uno = async () => {
    for (let clave; (clave = cola.shift());) {
      informar(`Descargando ${hechos + 1} de ${total}…`)
      try { await pedir('bajar', { clave, lote: total > 1 }) } catch (e) {
        try { await bajarCopia(clave); copias++ } catch { fallos++; motivos.add(e.message) }
      }
      hechos++
    }
  }
  try { await Promise.all(Array.from({ length: 6 }, uno)) } finally { bajando = $('#descargar').disabled = false }
  informar([total > fallos && `${total - fallos} en Descargas/Serapeo/Biblioteca.`, copias && `${copias} desde la copia guardada: la web ya no da el original.`, fallos && `${fallos} no se ${fallos === 1 ? 'pudo' : 'pudieron'} bajar: ${[...motivos].join(' ')}`].filter(Boolean).join(' '))
}

const transcribible = (clave) => { const r = modelo.items.find(([c]) => c === clave)?.[1]; return !!r?.marcador && ['video', 'audio'].includes(r.tipo) && !r.extracto }
let transcribiendo = null
/** De uno en uno: la transcripción ya usa todos los núcleos del equipo. */
async function transcribir(claves) {
  const cola = claves.filter(transcribible), motivos = new Set()
  if (transcribiendo || !cola.length) return
  const turno = transcribiendo = { parar: false }
  let hechos = 0, fallos = 0
  pintarSeleccion()
  for (const clave of cola) {
    if (turno.parar) break
    informar(`Transcribiendo ${hechos + fallos + 1} de ${cola.length}…`)
    try { await pedir('transcribir', { clave }); hechos++ } catch (e) { fallos++; motivos.add(e.message) }
  }
  transcribiendo = null
  await leer(true)
  informar([`${hechos} ${hechos === 1 ? 'transcrito' : 'transcritos'}.`, fallos && `${fallos} no se ${fallos === 1 ? 'pudo' : 'pudieron'}: ${[...motivos].join(' ')}`, turno.parar && 'Parado: lo que falta sigue elegido.'].filter(Boolean).join(' '))
}

async function quitarCarpeta(nombre, destino) {
  const detalle = destino ? 'Los recursos se moverán a «' + destino + '».' :
    'Sus entradas se quitarán de Guardados. Los archivos descargados seguirán en tu equipo.'
  if (!await confirmar('¿Eliminar «' + nombre + '»?', detalle)) return
  await pedir('eliminar-carpeta', { nombre, destino })
  vista = destino || null
  seleccion.clear()
  await leer(true)
  informar('Carpeta eliminada.')
}

const itemsEnCarpeta = () => modelo.items.filter(([, r]) => !vista || r.carpeta === vista)

function pintarSeleccion() {
  const total = seleccion.size
  $('#seleccion-total').textContent = total === 1 ? '1 seleccionado' : total ? total + ' seleccionados' : ''
  $('#seleccionar').disabled = !itemsEnCarpeta().some(([clave]) => !seleccion.has(clave))
  $('#limpiar').hidden = $('#eliminar').hidden = $('#etiquetar').hidden = !total
  $('#descargar').hidden = ![...seleccion].some(bajable)
  $('#transcribir').hidden = !transcribiendo && ![...seleccion].some(transcribible)
  $('#transcribir').textContent = transcribiendo ? 'Parar transcripción' : 'Transcribir'
  $('#mover').hidden = !total || !otrasCarpetas(vista).length || modelo.carpetas.length < 2
  for (const check of document.querySelectorAll('.check-recurso')) check.checked = seleccion.has(check.value)
}

function pintarCarpetas() {
  const nav = $('#carpetas')
  const enfocado = document.activeElement?.dataset.carpeta
  const botones = [null, ...modelo.carpetas].map((carpeta) => {
    const b = boton(carpeta ? carpeta + (carpeta === modelo.activa ? ' ✓' : '') : 'Todas', async () => {
      if (vista !== carpeta) seleccion.clear()
      vista = carpeta
      if (carpeta && carpeta !== modelo.activa) await pedir('activar', { nombre: carpeta })
      pintarCarpetas()
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(pintarRecursos)
      } else {
        pintarRecursos()
      }
    })
    b.dataset.carpeta = carpeta || ''
    if (carpeta) b.setAttribute('aria-label', carpeta)
    b.setAttribute('aria-current', String(vista === carpeta))
    if (carpeta === modelo.activa) b.title = 'Carpeta activa para guardar textos'
    return b
  })
  nav.replaceChildren(...botones)
  if (enfocado !== undefined) botones.find((b) => b.dataset.carpeta === enfocado)?.focus()
  $('#titulo').textContent = vista || 'Guardados'
  $('#carpeta-opciones').hidden = !vista
  $('#seleccionar').textContent = vista ? 'Seleccionar toda la carpeta' : 'Seleccionar todo'
}

function urlDeVista(blob) {
  const url = URL.createObjectURL(blob)
  urlsDeVista.add(url)
  return url
}

async function pintarVista(fila, clave, r, nombre, acciones) {
  const local = r.vistaLocal ? await datosDeVista('readonly', (almacen) => almacen.get(clave)).catch(() => null) : null
  if (!fila.isConnected) return
  const portada = local?.portada ? urlDeVista(local.portada) :
    /^(https?:|data:image\/(jpeg|png|gif|webp|avif|bmp)[;,])/i.test(r.preview) ? r.preview : ''
  const copia = local?.media ? urlDeVista(local.media) : ''
  const video = r.tipo === 'video'
  const origen = r.reproducir || (r.tipo === 'video' && /\.(mp4|webm|mov|m4v|ogv)([?#]|$)/i.test(r.recurso) ? r.recurso : '')
  const remoto = /^https?:\/\//i.test(origen) ? origen : ''

  function imagen(src) {
    const img = elemento('img')
    img.alt = ''
    img.loading = 'lazy'
    img.referrerPolicy = 'no-referrer'
    img.className = 'preview'
    img.addEventListener('error', () => img.remove(), { once: true })
    img.src = src
    return img
  }

  if ((video || r.tipo === 'audio') && (copia || remoto)) {
    const medio = elemento(video ? 'video' : 'audio')
    medio.className = video ? 'preview' : 'audio-preview'
    medio.controls = true
    medio.preload = 'metadata'
    medio.setAttribute('aria-label', nombre)
    if (video) {
      medio.muted = medio.defaultMuted = true
      medio.autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches
      medio.loop = medio.playsInline = true
      if (portada) medio.poster = portada
      medio.dataset.src = copia || remoto
      videosVisibles.observe(medio)
    } else medio.src = copia || remoto
    medio.onerror = () => {
      if (remoto && copia && medio.src === copia) medio.src = remoto
      else if (portada) medio.replaceWith(imagen(portada))
      else medio.remove()
    }
    fila.prepend(medio)
  } else if (portada || (copia && ['imagen', 'gif'].includes(r.tipo))) {
    const img = imagen(portada || copia)
    fila.prepend(img)
    const pedirVista = (modo) => VISOR.recordar(modo + clave, async () => (await pedir('ver', { clave, modo })).preview)
    VISOR.en(img, () => ({ imagen: img.currentSrc || img.src, ancho: img.naturalWidth, alto: img.naturalHeight,
      ...(video && { fuentes: [pedirVista('vista-directa'), pedirVista('vista-video')], falla: 'Este sitio no deja ver el vídeo aquí.' }) }))
  }
  if (r.importado && copia) {
    const guardar = elemento('a', 'Descargar archivo')
    guardar.href = copia
    guardar.download = nombre
    acciones.prepend(guardar)
  }
}

const cifrasDe = (r) => [r.autor && '@' + r.autor, ...Object.entries(CIFRAS).map(([k, [una, varias]]) => r[k] && corta.format(r[k]) + ' ' + (r[k] === 1 ? una : varias)),
  r.destaca && '×' + r.destaca.toFixed(1).replace('.', ',') + ' de lo normal'].filter(Boolean).join(' · ')

/** Una línea por vídeo: cómo empieza y cómo le fue. */
function filaGancho([, r], n) {
  const fila = elemento('li'), datos = elemento('div'), enlace = elemento('a', 'Ver recurso')
  datos.append(elemento('h2', '«' + r.gancho + '»'), Object.assign(elemento('p', cifrasDe(r) || 'Sin cifras'), { className: 'cifras' }), elemento('p', r.nombre))
  const destino = [r.recurso, r.fuente].find((u) => /^https?:\/\//.test(u))
  if (destino) { Object.assign(enlace, { href: destino, target: '_blank', rel: 'noreferrer' }); datos.append(enlace) }
  fila.append(Object.assign(elemento('p', String(n + 1)), { className: 'puesto' }), datos)
  return fila
}

function tarjeta([clave, r]) {
  const fila = elemento('li')
  const datos = elemento('div')
  const acciones = elemento('div')
  acciones.className = 'acciones'
  const descarga = modelo.descargas.get(r.id)
  const nombre = descarga?.filename?.split(/[\\/]/).pop() || r.nombre
  const rotulo = elemento('p', [TIPOS[r.tipo], r.carpeta].join(' · '))
  rotulo.className = 'etiqueta'
  datos.append(rotulo, elemento('h2', nombre))
  const cifras = cifrasDe(r)
  if (cifras) datos.append(Object.assign(elemento('p', cifras), { className: 'cifras' }))
  if (r.publicado) datos.append(elemento('p', 'Publicado el ' + soloDia.format(r.publicado)))
  datos.append(elemento('p', (r.publicado ? 'Guardado el ' : '') + fecha.format(r.fecha)))
  if (r.nota) datos.append(Object.assign(elemento('p', r.nota), { className: 'nota' }))
  if (r.etiquetas?.length) {
    const lista = elemento('div')
    lista.className = 'etiquetas'
    lista.append(...r.etiquetas.map((e) => {
      const b = boton(e, () => filtrarEtiqueta(igual(e, etiqueta) ? '' : e))
      b.setAttribute('aria-pressed', igual(e, etiqueta))
      return b
    }))
    datos.append(lista)
  }
  if (r.importado) {
    const detalle = [r.formato, medida.format(r.bytes / 1000000)].filter(Boolean).join(' · ')
    datos.append(elemento('p', detalle))
  }
  if (r.gancho) datos.append(Object.assign(elemento('p', 'Empieza: «' + r.gancho + '»'), { className: 'gancho' }))
  if (r.extracto) {
    const extracto = elemento('p', r.extracto)
    extracto.className = 'extracto'
    if (r.extracto.length > 260) {
      const detalles = document.createElement('details')
      const resumen = elemento('summary', 'Leer texto')
      detalles.append(resumen, extracto)
      datos.append(elemento('p', r.extracto.slice(0, 140).trimEnd() + '…'))
      datos.append(detalles)
    } else {
      datos.append(extracto)
    }
  }
  try {
    const u = new URL(r.fuente)
    if (/^https?:$/.test(u.protocol)) {
      const esRecurso = r.marcador && r.tipo !== 'texto' && r.recurso && /^https?:\/\//.test(r.recurso) && !/^https?:\/\/(www\.)?instagram\.com\//i.test(r.fuente)
      const fuente = elemento('a', esRecurso ? 'Ver recurso' : 'Ver origen')
      fuente.title = u.hostname
      fuente.href = esRecurso ? r.recurso : u.href
      fuente.target = '_blank'
      fuente.rel = 'noreferrer'
      datos.append(fuente)
    }
  } catch {}
  if (bajable(clave)) acciones.append(boton('Descargar', () => descargar([clave])))
  if (descarga?.state === 'complete' && descarga.exists) {
    acciones.append(boton('Mostrar en carpeta', () => chrome.downloads.show(r.id)))
  } else if (r.archivo) {
    acciones.append(boton('Mostrar en carpeta', () => pedir('mostrar', { clave })))
  } else if (descarga || (!r.marcador && !r.importado)) {
    const estado = descarga?.state === 'in_progress' ? 'Descargando…' :
      descarga?.state === 'interrupted' ? 'Descarga interrumpida' : 'Archivo sin registro en Chrome'
    datos.append(elemento('p', estado))
  }
  if (r.extracto && (!r.archivo || r.tipo !== 'texto') && !r.importado) acciones.append(boton('Copiar texto', () => navigator.clipboard.writeText(r.extracto)))
  const opciones = boton('Acciones', () => mostrarMenu(opciones, [
    ['Etiquetas y nota', () => anotarFicha([clave])],
    ...(transcribible(clave) ? [['Transcribir', () => transcribir([clave])]] : []),
    ...otrasCarpetas(r.carpeta).map((c) => ['Mover a «' + c + '»', () => mover([clave], c)]),
    ['Quitar de Guardados', () => quitar([clave]), 'peligro'],
  ]))
  opciones.className = 'desplegar'
  opciones.setAttribute('aria-label', 'Acciones de ' + nombre)
  acciones.append(opciones)
  const check = document.createElement('input')
  check.type = 'checkbox'
  check.className = 'check-recurso'
  check.value = clave
  check.setAttribute('aria-label', 'Seleccionar ' + nombre)
  check.onchange = () => {
    if (check.checked) seleccion.add(clave)
    else seleccion.delete(clave)
    pintarSeleccion()
  }
  fila.append(datos, acciones, check)
  queueMicrotask(() => pintarVista(fila, clave, r, nombre, acciones))
  return fila
}

const igual = (a, b) => a.toLowerCase() === b.toLowerCase()
function filtrarEtiqueta(e) { etiqueta = e; pintarRecursos() }
/** Lo que se ve: carpeta, tipo, etiqueta y búsqueda, en el orden pedido. Lo que no tiene ese dato, al final. */
function visibles() {
  const buscar = $('#buscar').value.trim().toLocaleLowerCase('es')
  const items = itemsEnCarpeta().filter(([, r]) => (!tipo || r.tipo === tipo) && (!etiqueta || r.etiquetas?.some((e) => igual(e, etiqueta))) && (!soloGanchos || r.gancho) &&
    [r.nombre, r.titulo, r.fuente, r.extracto, r.carpeta, r.autor, r.nota, r.gancho, ...(r.etiquetas || [])].filter(Boolean).join(' ').toLocaleLowerCase('es').includes(buscar))
  const por = orden || (soloGanchos && 'vistas')
  return por ? items.sort((a, b) => (b[1][por] || 0) - (a[1][por] || 0)) : items
}

function pintarRecursos() {
  if (etiqueta && !todasLasEtiquetas().some((e) => igual(e, etiqueta))) etiqueta = ''
  const conGancho = modelo.items.some(([, r]) => r.gancho)
  soloGanchos &&= conGancho
  $('#ganchos').hidden = !conGancho
  $('#ganchos').setAttribute('aria-pressed', String(soloGanchos))
  $('.seleccion').hidden = soloGanchos // ahí no hay casillas: no se quita lo que no se ve
  $('#recursos').classList.toggle('ganchos', soloGanchos)
  const items = visibles()
  $('#etiqueta').hidden = !todasLasEtiquetas().length
  $('#etiqueta').textContent = etiqueta || 'Etiquetas'
  $('#orden').textContent = ORDENES[orden || (soloGanchos ? 'vistas' : '')]
  $('#resumen').textContent = items.length === 1 ? '1 recurso' : items.length + ' recursos'
  videosVisibles.disconnect()
  for (const url of urlsDeVista) URL.revokeObjectURL(url)
  urlsDeVista.clear()
  $('#recursos').replaceChildren(...(items.length ? items.map(soloGanchos ? filaGancho : tarjeta) : [elemento('li', $('#buscar').value.trim() || tipo || etiqueta
    ? 'No hay coincidencias.' : 'Elige archivos en el panel y pulsa «Guardar en», o selecciona texto en una página y elige «Guardar selección en Serapeo».')]))
  pintarSeleccion()
}

async function leer(forzar = false) {
  const turno = ++revision
  const datos = await chrome.storage.local.get()
  const items = Object.entries(datos).filter(([clave]) => clave.startsWith('recurso-')).sort((a, b) => b[1].fecha - a[1].fecha)
  const descargas = await Promise.all(items.filter(([, r]) => r.id !== undefined)
    .map(async ([, r]) => [r.id, (await chrome.downloads.search({ id: r.id }))[0]]))
  if (turno !== revision) return
  const siguiente = { items, descargas: new Map(descargas), carpetas: datos.carpetas || ['General'], activa: datos.activa || 'General',
    perfiles: Object.entries(datos).filter(([clave]) => clave.startsWith('perfil-')).sort((a, b) => a[1].nombre.localeCompare(b[1].nombre, 'es')) }
  const firma = JSON.stringify([items, descargas, siguiente.carpetas, siguiente.activa, siguiente.perfiles.map(([clave]) => clave)])
  if (!forzar && modelo?.firma === firma) return
  modelo = { ...siguiente, firma }
  if (vista && !modelo.carpetas.includes(vista)) vista = null
  const vigentes = new Set(itemsEnCarpeta().map(([clave]) => clave))
  for (const clave of seleccion) if (!vigentes.has(clave)) seleccion.delete(clave)
  pintarCarpetas()
  pintarPerfiles()
  pintarRecursos()
}
function pintarPerfiles() {
  $('#perfiles').hidden = !modelo.perfiles.length
  $('#perfiles-lista').replaceChildren(...modelo.perfiles.map(([clave, p]) => {
    const fila = elemento('li'), enlace = elemento('a', p.nombre), quitar = boton('Quitar', () => chrome.storage.local.remove(clave))
    Object.assign(enlace, { href: p.url, target: '_blank', rel: 'noreferrer' })
    enlace.append(elemento('small', new URL(p.url).hostname.replace(/^www\./, '')))
    quitar.setAttribute('aria-label', 'Dejar de seguir a ' + p.nombre)
    fila.append(enlace, quitar)
    return fila
  }))
}

$('#nueva').onsubmit = async (e) => {
  e.preventDefault()
  const nombre = $('#nombre').value.trim().normalize('NFC')
  try {
    await pedir('crear', { nombre })
    vista = nombre
    seleccion.clear()
    e.target.reset()
    informar('')
    await leer(true)
  } catch (error) { informar(error.message) }
}
$('#agregar').onclick = () => $('#archivo').click()
$('#archivo').onchange = async (e) => {
  const [archivo] = e.target.files
  e.target.value = ''
  if (!archivo || !modelo) return
  const carpeta = vista || modelo.activa
  const clave = 'recurso-' + crypto.randomUUID()
  const mime = archivo.type
  const tipo = mime === 'image/gif' ? 'gif' : mime.startsWith('image/') ? 'imagen' :
    mime.startsWith('video/') ? 'video' : mime.startsWith('audio/') ? 'audio' :
    mime.startsWith('text/') || /\.(txt|md|csv|json|srt|vtt|log)$/i.test(archivo.name) ? 'texto' : 'archivo'
  $('#agregar').disabled = true
  try {
    const extracto = tipo === 'texto' ? (await archivo.slice(0, 2000).text()).trim() : ''
    await datosDeVista('readwrite', (almacen) => almacen.put({ media: archivo }, clave))
    try {
      await pedir('importar', { clave, carpeta, tipo, nombre: archivo.name, formato: mime, bytes: archivo.size, extracto })
    } catch (error) {
      await datosDeVista('readwrite', (almacen) => almacen.delete(clave)).catch(() => {})
      throw error
    }
    informar('Guardado en ' + carpeta + '.')
  } catch (error) { informar(error.message) }
  finally { $('#agregar').disabled = false }
}
$('#buscar').oninput = () => { if (modelo) pintarRecursos() }
$('#tipo').onclick = (e) => {
  const origen = e.currentTarget
  mostrarMenu(origen, Object.entries({ '': 'Todos los tipos', ...TIPOS }).map(([valor, etiqueta]) => [
    etiqueta, () => { tipo = valor; origen.textContent = etiqueta; pintarRecursos() }, tipo === valor,
  ]))
}
$('#orden').onclick = (e) => mostrarMenu(e.currentTarget, Object.entries(ORDENES).map(([valor, texto]) => [texto, () => { orden = valor; pintarRecursos() }, orden === valor]))
$('#etiqueta').onclick = (e) => mostrarMenu(e.currentTarget, ['', ...todasLasEtiquetas()].map((v) => [v || 'Todas', () => filtrarEtiqueta(v), igual(v, etiqueta)]))
$('#ganchos').onclick = () => { soloGanchos = !soloGanchos; pintarRecursos() }
$('#transcribir').onclick = () => { if (transcribiendo) { transcribiendo.parar = true; informar('Termina el que está en marcha y para.') } else transcribir([...seleccion]).catch((e) => informar(e.message)) }
$('#etiquetar').onclick = () => anotarFicha([...seleccion])

const hoy = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const bajarBlob = (blob, nombre) => chrome.downloads.download({ url: URL.createObjectURL(blob), filename: 'Serapeo/' + nombre, conflictAction: 'uniquify' })
$('#exportar').onclick = async () => {
  const items = seleccion.size ? modelo.items.filter(([clave]) => seleccion.has(clave)) : visibles()
  if (!items.length) return informar('No hay nada que exportar aquí.')
  try {
    await bajarBlob(new Blob([COPIA.csv(items.map(([, r]) => r))], { type: 'text/csv' }), 'serapeo-guardados-' + hoy() + '.csv')
    informar((items.length === 1 ? '1 recurso exportado' : items.length + ' recursos exportados') + ' a Descargas/Serapeo.')
  } catch (e) { informar(e.message) }
}
/** Un trabajo largo con los datos: sus botones esperan a que acabe. */
async function conDatos(tarea) {
  const botones = [$('#copiar'), $('#restaurar')]
  botones.forEach((b) => { b.disabled = true })
  try { await tarea() } catch (e) { informar(e.message) } finally { botones.forEach((b) => { b.disabled = false }) }
}
$('#copiar').onclick = () => conDatos(async () => {
  const copia = await COPIA.crear(await chrome.storage.local.get(), (clave) => datosDeVista('readonly', (almacen) => almacen.get(clave)), (n, total) => informar(`Preparando la copia: ${n} de ${total}…`))
  await bajarBlob(copia, 'serapeo-copia-' + hoy() + '.zip')
  informar('Copia hecha en Descargas/Serapeo (' + medida.format(copia.size / 1e6) + ').')
})
$('#restaurar').onclick = () => $('#archivo-copia').click()
$('#archivo-copia').onchange = (e) => {
  const [archivo] = e.target.files
  if (archivo) conDatos(async () => {
    informar('Leyendo la copia…')
    const copia = await COPIA.leer(archivo, MEDIOS.etiquetas)
    await pedir('restaurar', { carpetas: copia.carpetas, bajados: copia.bajados })
    const ya = await chrome.storage.local.get(), nuevos = copia.recursos.filter(([clave]) => !ya[clave])
    await chrome.storage.local.set(Object.fromEntries(copia.perfiles.filter(([clave]) => !ya[clave])))
    let sinVista = 0
    // Por tandas: una escritura por recurso repintaría la página miles de veces.
    for (let k = 0; k < nuevos.length; k += 100) {
      const tanda = {}
      for (const [clave, r] of nuevos.slice(k, k + 100)) {
        const local = await copia.vista(clave).catch(() => { sinVista++; return null })
        if (local) await datosDeVista('readwrite', (almacen) => almacen.put(local, clave))
        tanda[clave] = { ...r, carpeta: ya.carpetas.find((c) => igual(c, r.carpeta || '')) || ya.activa || ya.carpetas[0], ...(local && { vistaLocal: true }) }
      }
      await chrome.storage.local.set(tanda)
      informar(`Restaurando: ${Math.min(k + 100, nuevos.length)} de ${nuevos.length}…`)
    }
    await leer(true)
    const repetidos = copia.recursos.length - nuevos.length
    informar([nuevos.length === 1 ? '1 recurso restaurado.' : nuevos.length + ' recursos restaurados.', repetidos && `${repetidos} ya ${repetidos === 1 ? 'estaba y no cambió' : 'estaban y no cambiaron'}.`, sinVista && `${sinVista} sin su vista previa: la copia está dañada.`].filter(Boolean).join(' '))
  })
  e.target.value = ''
}
$('#carpeta-opciones').onclick = (e) => {
  const carpeta = vista
  mostrarMenu(e.currentTarget, [
    ['Eliminar carpeta y sus entradas', () => quitarCarpeta(carpeta), 'peligro'],
    ...otrasCarpetas(carpeta).map((destino) => ['Mover todo a «' + destino + '» y eliminar carpeta', () => quitarCarpeta(carpeta, destino)]),
  ])
}
$('#seleccionar').onclick = () => { itemsEnCarpeta().forEach(([clave]) => seleccion.add(clave)); pintarSeleccion() }
$('#limpiar').onclick = () => { seleccion.clear(); pintarSeleccion() }
$('#mover').onclick = (e) => {
  const claves = [...seleccion]
  mostrarMenu(e.currentTarget, otrasCarpetas(vista).map((c) => [c, () => mover(claves, c)]))
}
$('#descargar').onclick = () => descargar([...seleccion]).catch((e) => informar(e.message))
$('#eliminar').onclick = () => quitar([...seleccion]).catch((e) => informar(e.message))
const refrescar = () => leer().catch((e) => informar(e.message))
chrome.storage.onChanged.addListener((_, area) => { if (area === 'local') refrescar() })
chrome.downloads.onChanged.addListener((d) => { if (d.state || d.exists) refrescar() })
window.addEventListener('focus', () => { if (modelo?.descargas.size) refrescar() })
const error = new URLSearchParams(location.search).get('error')
if (error) informar(error)
refrescar()
