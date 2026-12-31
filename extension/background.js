importScripts('medios.js', 'documentos.js', 'motor-listo.js', 'biblioteca-medios.js', 'biblioteca-fondo.js')

// El icono (y Alt+Shift+A) abre el panel lateral en vez de un popup.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

// Un documento que hay que armar (Scribd, SlideShare) se arma en el panel. Va antes de cualquier espera: abrirlo pide el clic recién hecho.
chrome.runtime.onMessage.addListener((m, { tab, frameId }) => {
  if (m?.serapeo === 'documento' && tab && frameId === 0 && DOCUMENTOS.deEnlace(tab.url)?.modo) chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {})
})

// Recién instalada (o actualizada) y sin motor: la instalación se abre sola.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (!MEDIOS.tienda && ['install', 'update'].includes(reason) && !(await MOTOR.probar())) MOTOR.abrir()
})

// Listas de vídeo (HLS/DASH) que pide el reproductor de cada pestaña, también dentro de iframes: con ellas
// el motor baja el vídeo de webs que yt-dlp no conoce. Solo se anotan en memoria; se borran al cambiar de página.
// En webs que cambian de página sin recargar quedan las anteriores: el motor elige la que dura lo mismo que el vídeo abierto.
// Los archivos de vídeo van aparte: el recolector no ve los de un iframe de otra web ni los de un componente cerrado.
let cola = Promise.resolve()
const notas = (id) => [`listas-${id}`, `archivos-${id}`]
chrome.webRequest.onHeadersReceived.addListener((d) => {
  if (d.tabId < 0) return
  if (d.type === 'main_frame') { cola = cola.then(() => chrome.storage.session.remove(notas(d.tabId))).catch(() => {}); return }
  const tipo = d.responseHeaders?.find((h) => h.name.toLowerCase() === 'content-type')?.value || ''
  const { pathname } = new URL(d.url), lista = /mpegurl|dash\+xml/i.test(tipo) || /\.(m3u8|mpd)$/i.test(pathname)
  const archivo = d.type === 'media' && (/^video\//i.test(tipo) || /\.(mp4|webm|mov|m4v)$/i.test(pathname))
  if (d.statusCode >= 400 || !(lista || archivo)) return
  const clave = notas(d.tabId)[lista ? 0 : 1]
  cola = cola.then(async () => {
    const antes = (await chrome.storage.session.get(clave))[clave] || []
    if (antes.some((l) => l.url === d.url)) return // las listas en directo se repiten cada pocos segundos
    await chrome.storage.session.set({ [clave]: [...antes, { url: d.url, de: d.initiator || '', marco: d.frameId }].slice(-40) })
  }).catch(() => {})
}, { urls: ['<all_urls>'], types: ['main_frame', 'xmlhttprequest', 'media', 'other'] }, ['responseHeaders'])
chrome.tabs.onRemoved.addListener((id) => chrome.storage.session.remove(notas(id)))
