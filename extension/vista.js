/** El visor: al pasar por una miniatura se ve entera y en grande y, si lleva a un vídeo, se reproduce ese vídeo.
 *  Lo usan el panel y Guardados. Una fuente es una dirección o una función que la consigue; se prueban en orden. */
const VISOR = (() => {
  const ESPERA = 300, CARGA = 12000
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')
  const conseguidas = new Map()

  /** La misma respuesta para la misma miniatura. Lo que falla se vuelve a pedir pasado un minuto. */
  const recordar = (clave, pedir) => (nueva) => {
    if (nueva || !conseguidas.has(clave)) {
      const p = pedir()
      conseguidas.set(clave, p)
      p.catch(() => setTimeout(() => conseguidas.delete(clave), 60000))
      if (conseguidas.size > 300) conseguidas.delete(conseguidas.keys().next().value)
    }
    return conseguidas.get(clave)
  }

  const carga = (v, u) => new Promise((listo) => {
    const fin = (bien) => { clearTimeout(reloj); v.onloadeddata = v.onerror = null; listo(bien) }
    const reloj = setTimeout(() => fin(false), CARGA)
    v.onloadeddata = () => fin(v.videoWidth > 0)
    v.onerror = () => fin(false)
    v.src = u
  })
  const soltar = (v) => { v.pause(); v.removeAttribute('src'); v.load() }

  /** Reproduce en `v` la primera fuente que se vea. false si ninguna se ve o si ya no hace falta. */
  async function reproducir(v, fuentes, hace = () => true) {
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto' })
    for (const f of fuentes) {
      // Una dirección conseguida caduca, y YouTube rechaza alguna recién dada: antes de pasar a la siguiente fuente se pide otra.
      for (const nueva of typeof f === 'string' ? [false] : [false, true]) {
        const u = await (typeof f === 'string' ? f : f(nueva).catch(() => ''))
        if (!hace()) return false
        if (!u) break
        const bien = await carga(v, u)
        if (!hace()) return false
        if (!bien) continue
        if (!quieto.matches) v.play().catch(() => {})
        return true
      }
    }
    return false
  }

  let caja, medio, pie, turno = 0, reloj, ancla
  function crear() {
    caja = Object.assign(document.createElement('div'), { className: 'visor', popover: 'manual' })
    caja.setAttribute('aria-hidden', 'true') // repite lo que ya dice la miniatura
    medio = Object.assign(document.createElement('div'), { className: 'visor-medio' })
    pie = Object.assign(document.createElement('p'), { className: 'visor-pie' })
    caja.append(medio, pie)
    document.body.append(caja)
    addEventListener('scroll', cerrar, { capture: true, passive: true })
    addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar() })
    addEventListener('blur', cerrar)
  }

  /** Al lado de la miniatura, donde más quepa, con la proporción de lo que enseña. */
  function colocar(ancho, alto) {
    if (!ancla?.isConnected) return cerrar()
    const r = ancla.getBoundingClientRect(), borde = 12, extra = pie.offsetHeight
    const debajo = innerHeight - r.bottom - borde - 8, encima = r.top - borde - 8, abajo = debajo >= encima
    const hueco = Math.max(120, Math.min(Math.max(debajo, encima) - extra, innerHeight * .64))
    const w = Math.min(innerWidth - borde * 2, 520, Math.max(160, hueco * ancho / alto)), h = Math.min(hueco, w * alto / ancho)
    medio.style.height = `${h}px`
    caja.style.width = `${w}px`
    caja.style.left = `${Math.max(borde, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - borde))}px`
    caja.style.top = `${Math.max(borde, abajo ? r.bottom + 8 : r.top - 8 - h - extra)}px`
  }

  function cerrar() {
    clearTimeout(reloj)
    turno++
    ancla = null
    if (!caja?.matches(':popover-open')) return
    caja.hidePopover()
    for (const v of medio.querySelectorAll('video')) soltar(v)
    medio.replaceChildren()
  }

  /** datos: { imagen, original, fuentes, texto, falla, ancho, alto } */
  async function abrir(el, datos) {
    cerrar()
    if (!caja) crear()
    const mio = turno, hace = () => mio === turno, { imagen, original, fuentes = [], texto = '', falla = '', ancho, alto } = datos
    ancla = el
    const poner = (nuevo, w, h) => { medio.replaceChildren(nuevo); if (w && h) colocar(w, h) }
    const foto = (src) => new Promise((listo) => {
      const img = Object.assign(document.createElement('img'), { alt: '', referrerPolicy: 'no-referrer' })
      img.onload = () => { if (hace() && !medio.querySelector('video')) poner(img, img.naturalWidth, img.naturalHeight); listo(true) }
      img.onerror = () => listo(false)
      img.src = src
    })
    pie.textContent = fuentes.length ? 'Cargando el vídeo…' : texto
    medio.classList.toggle('espera', !!fuentes.length)
    caja.showPopover()
    colocar(ancho || 16, alto || 9)
    const ver = (async () => { if (imagen) await foto(imagen); if (original && original !== imagen && hace()) await foto(original) })()
    if (!fuentes.length) return
    const v = document.createElement('video')
    const bien = await reproducir(v, fuentes, hace)
    if (!hace()) return soltar(v)
    medio.classList.remove('espera')
    if (bien) poner(v, v.videoWidth, v.videoHeight)
    else { soltar(v); await ver; if (!hace()) return }
    if (!bien && !medio.firstChild) return cerrar()
    pie.textContent = bien ? texto : falla
    if (bien) colocar(v.videoWidth, v.videoHeight)
  }

  /** Abre el visor al detenerse sobre `el` o al llegar con el teclado; `datos` se pide en ese momento. */
  function en(el, datos) {
    const pronto = () => { clearTimeout(reloj); reloj = setTimeout(() => { const d = el.isConnected && datos(); if (d) abrir(el, d) }, ESPERA) }
    // Con pointermove y no pointerenter: si se cierra un menú o corre la lista bajo el ratón quieto, no se abre.
    let dentro = false
    el.addEventListener('pointermove', (e) => { if (!dentro && e.pointerType !== 'touch') { dentro = true; pronto() } })
    el.addEventListener('pointerleave', () => { dentro = false })
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) pronto() })
    for (const t of ['pointerleave', 'blur', 'click']) el.addEventListener(t, cerrar)
  }
  return { en, cerrar, reproducir, recordar }
})()
