/** ¿Está el motor? Lo usan el panel, el fondo y la página de instalación. */
const MOTOR = {
  HOST: 'com.keepit', // nombre interno anterior: cambiarlo dejaría sin motor a quien ya lo tiene
  falta: (motivo) => /not found|forbidden/i.test(motivo || ''),
  /** true si el motor arranca y contesta. */
  probar: () => new Promise((listo) => {
    let puerto, reloj
    const fin = (v) => { clearTimeout(reloj); listo(v) }
    try { puerto = chrome.runtime.connectNative(MOTOR.HOST) } catch { return listo(false) }
    puerto.onDisconnect.addListener(() => { void chrome.runtime.lastError; fin(false) })
    puerto.onMessage.addListener(() => { puerto.disconnect(); fin(true) })
    reloj = setTimeout(() => { puerto.disconnect(); fin(false) }, 10000)
    puerto.postMessage({ id: 0, capacidad: true })
  }),
  /** Abre la instalación, o trae a la vista la que ya estaba abierta. */
  async abrir() {
    const url = chrome.runtime.getURL('instalar.html')
    const [ya] = await chrome.runtime.getContexts({ contextTypes: ['TAB'], documentUrls: [url] })
    return ya ? chrome.tabs.update(ya.tabId, { active: true }) : chrome.tabs.create({ url })
  },
}
