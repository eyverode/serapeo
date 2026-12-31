// ZIP sin comprimir: los medios ya vienen comprimidos, comprimirlos otra vez solo gasta tiempo.
var ZIP = (() => {
  const T = new Uint32Array(256).map((_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  })

  /** CRC-32 por trozos: crc32(0, a) y luego crc32(resultado, b) da lo mismo que crc32(0, a+b). */
  function crc32(crc, b) {
    crc = ~crc
    for (let i = 0; i < b.length; i++) crc = T[(crc ^ b[i]) & 255] ^ (crc >>> 8)
    return ~crc >>> 0
  }

  const bytes = (...campos) => {
    const v = new DataView(new ArrayBuffer(campos.reduce((s, [n]) => s + n, 0)))
    let o = 0
    for (const [n, x] of campos) { n === 4 ? v.setUint32(o, x, true) : v.setUint16(o, x, true); o += n }
    return new Uint8Array(v.buffer)
  }

  /** Nombres repetidos dentro del ZIP: foto.jpg, foto-2.jpg… */
  function unicos(nombres) {
    const usados = new Set()
    return nombres.map((nombre) => {
      let n = nombre, k = 1
      while (usados.has(n.toLowerCase())) n = nombre.replace(/(\.\w+)?$/, (e) => `-${++k}${e}`)
      usados.add(n.toLowerCase())
      return n
    })
  }

  /** archivos: [{ nombre, crc, datos: Blob | Uint8Array }] → Blob del ZIP.
   *  shortcut: sin ZIP64 (hasta 4 GB y 65535 archivos); ampliar si alguien baja más que eso. */
  function crear(archivos, fecha = new Date()) {
    const enc = new TextEncoder(), partes = [], central = []
    const hora = (fecha.getHours() << 11) | (fecha.getMinutes() << 5) | (fecha.getSeconds() >> 1)
    const dia = ((fecha.getFullYear() - 1980) << 9) | ((fecha.getMonth() + 1) << 5) | fecha.getDate()
    const nombres = unicos(archivos.map((a) => a.nombre))
    let off = 0
    archivos.forEach((a, i) => {
      const nom = enc.encode(nombres[i]), tam = a.datos.size ?? a.datos.length
      if (off + 30 + nom.length + tam > 0xffffffff) throw new Error('ZIP de más de 4 GB')
      // versión 2.0, bit 11 = nombre en UTF-8, método 0 = sin comprimir
      const comun = [[2, 20], [2, 0x0800], [2, 0], [2, hora], [2, dia], [4, a.crc], [4, tam], [4, tam], [2, nom.length], [2, 0]]
      partes.push(bytes([4, 0x04034b50], ...comun), nom, a.datos)
      central.push(bytes([4, 0x02014b50], [2, 20], ...comun, [2, 0], [2, 0], [2, 0], [4, 0], [4, off]), nom)
      off += 30 + nom.length + tam
    })
    const tamCentral = central.reduce((s, b) => s + b.length, 0), n = archivos.length
    const fin = bytes([4, 0x06054b50], [2, 0], [2, 0], [2, n], [2, n], [4, tamCentral], [4, off], [2, 0])
    return new Blob([...partes, ...central, fin], { type: 'application/zip' })
  }

  /** Lee un ZIP como los de arriba. Cada entrada se abre cuando hace falta: la copia puede pesar gigas. */
  async function leer(blob) {
    const vista = async (a, b) => new DataView(await blob.slice(a, b).arrayBuffer())
    const desde = Math.max(0, blob.size - 65557), cola = await vista(desde, blob.size)
    let f = cola.byteLength - 22
    while (f >= 0 && cola.getUint32(f, true) !== 0x06054b50) f--
    if (f < 0) throw new Error('no es un ZIP')
    const n = cola.getUint16(f + 10, true), inicio = cola.getUint32(f + 16, true), c = await vista(inicio, inicio + cola.getUint32(f + 12, true)), salida = []
    for (let k = 0, o = 0; k < n; k++) {
      if (c.getUint32(o, true) !== 0x02014b50 || c.getUint16(o + 10, true) !== 0) throw new Error('ZIP comprimido o dañado')
      const largo = c.getUint16(o + 28, true), tam = c.getUint32(o + 24, true), off = c.getUint32(o + 42, true)
      salida.push({ nombre: new TextDecoder().decode(new Uint8Array(c.buffer, o + 46, largo)), crc: c.getUint32(o + 16, true), tam, abrir: async () => {
        const h = await vista(off, off + 30), d = off + 30 + h.getUint16(26, true) + h.getUint16(28, true)
        return blob.slice(d, d + tam)
      } })
      o += 46 + largo + c.getUint16(o + 30, true) + c.getUint16(o + 32, true)
    }
    return salida
  }

  // Lo que se baja espera en el disco del navegador hasta entrar en su ZIP: en memoria, Chrome pierde los datos a partir de unos 500 MB.
  let raiz
  const carpeta = () => raiz ||= (async () => {
    const d = await navigator.storage.getDirectory()
    // Restos de un panel que se cerró a medias. Un día de margen: puede haber otro panel bajando.
    try { for await (const [n, h] of d.entries()) if (h.kind === 'file' && Date.now() - (await h.getFile()).lastModified > 864e5) await d.removeEntry(n) } catch {}
    return d
  })().catch((e) => { raiz = null; throw e })
  async function temporal() {
    const d = await carpeta(), n = crypto.randomUUID(), h = await d.getFileHandle(n, { create: true }), w = await h.createWritable()
    return {
      escribir: (trozos) => w.write(new Blob(trozos)),
      cerrar: async () => { await w.close(); return h.getFile() },
      tirar: async () => { await w.abort().catch(() => {}); await d.removeEntry(n).catch(() => {}) },
    }
  }
  /** Quita del disco los que salieron de `temporal`; los demás los ignora. */
  const borrar = async (datos) => { for (const f of datos) if (f instanceof File) await (await carpeta()).removeEntry(f.name).catch(() => {}) }

  return { crc32, crear, leer, unicos, temporal, borrar }
})()
if (typeof module !== 'undefined') module.exports = ZIP
