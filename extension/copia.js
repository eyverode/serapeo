// Lo guardado, fuera de la extensión: una tabla CSV y una copia (ZIP) que se puede restaurar.
var COPIA = (() => {
  const Z = typeof ZIP === 'undefined' ? require('./zip.js') : ZIP
  const TIPOS = ['imagen', 'gif', 'video', 'audio', 'texto', 'documento', 'archivo']
  const TEXTOS = ['nombre', 'titulo', 'fuente', 'carpeta', 'recurso', 'reproducir', 'preview', 'medio', 'huella', 'extracto', 'archivo', 'autor', 'nota', 'formato', 'gancho']
  const NUMEROS = ['fecha', 'publicado', 'bytes', 'vistas', 'likes', 'comentarios', 'compartidos', 'guardados', 'destaca']
  const COLUMNAS = ['Nombre', 'Tipo', 'Carpeta', 'Etiquetas', 'Nota', 'Autor', 'Vistas', 'Likes', 'Comentarios', 'Compartidos', 'Guardados', 'Veces lo normal', 'Publicado', 'Guardado el', 'Gancho', 'Texto', 'Enlace']

  // Un texto que empieza como una fórmula, Excel lo ejecutaría: el apóstrofo lo deja en texto.
  const celda = (v) => {
    const t = typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v ?? '')
    return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
  }
  const dia = (ms) => { const f = new Date(ms); return ms ? [f.getFullYear(), f.getMonth() + 1, f.getDate()].map((n) => String(n).padStart(2, '0')).join('-') : '' }
  /** Con BOM y punto y coma: así Excel en español la abre en columnas y con sus tildes. */
  function csv(recursos) {
    const filas = recursos.map((r) => [r.nombre, r.tipo, r.carpeta, (r.etiquetas || []).join(', '), r.nota, r.autor, r.vistas, r.likes, r.comentarios, r.compartidos, r.guardados, r.destaca && r.destaca.toFixed(1).replace('.', ','), dia(r.publicado), dia(r.fecha), r.gancho, r.extracto,
      /^https?:/.test(r.recurso) && !/instagram\.com/.test(r.fuente) ? r.recurso : r.fuente])
    return '\ufeff' + [COLUMNAS, ...filas].map((f) => f.map(celda).join(';')).join('\r\n') + '\r\n'
  }

  async function crcDe(blob) {
    let crc = 0
    const lector = blob.stream().getReader()
    for (let p; !(p = await lector.read()).done;) crc = Z.crc32(crc, p.value)
    return crc
  }

  /** datos: chrome.storage.local entero. vistaDe(clave) → { portada, media } guardados en el equipo. */
  async function crear(datos, vistaDe, avance = () => {}) {
    const recursos = Object.entries(datos).filter(([k]) => k.startsWith('recurso-')), vistas = {}, archivos = []
    for (const [n, [clave, r]] of recursos.entries()) {
      avance(n + 1, recursos.length)
      const vista = r.vistaLocal && await vistaDe(clave)
      for (const parte of ['portada', 'media']) {
        const blob = vista?.[parte]
        if (!blob) continue
        ;(vistas[clave] ??= {})[parte] = blob.type
        archivos.push({ nombre: `vistas/${clave}.${parte}`, crc: await crcDe(blob), datos: blob })
      }
    }
    const json = new Blob([JSON.stringify({ keepit: 1, creada: Date.now(), carpetas: datos.carpetas || ['General'], bajados: datos.bajados || [], recursos: Object.fromEntries(recursos), vistas,
      perfiles: Object.fromEntries(Object.entries(datos).filter(([k]) => k.startsWith('perfil-'))) })])
    return Z.crear([{ nombre: 'keepit.json', crc: await crcDe(json), datos: json }, ...archivos])
  }

  /** Solo pasan los campos conocidos y con su tipo: el archivo puede venir de cualquier parte. */
  function limpiar(r, etiquetas) {
    if (!r || !TIPOS.includes(r.tipo) || typeof r.nombre !== 'string') return null
    const o = { tipo: r.tipo }
    for (const k of TEXTOS) if (typeof r[k] === 'string') o[k] = r[k]
    for (const k of NUMEROS) if (Number.isFinite(r[k]) && r[k] >= 0) o[k] = r[k]
    for (const k of ['marcador', 'importado']) if (r[k] === true) o[k] = true
    o.fecha ||= Date.now()
    if (Array.isArray(r.etiquetas)) o.etiquetas = etiquetas(r.etiquetas)
    return o
  }

  function perfil(p) {
    const textos = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(-3000) : [])
    return p && typeof p.nombre === 'string' && /^https:\/\//.test(p.url) && p.desde > 0 && p.tocado > 0
      ? { nombre: p.nombre, url: p.url, desde: p.desde, tocado: p.tocado, vistos: textos(p.vistos), viendo: textos(p.viendo) } : null
  }

  async function leer(blob, etiquetas) {
    const NO = 'Ese archivo no es una copia de Serapeo.'
    const dentro = new Map((await Z.leer(blob).catch(() => { throw new Error(NO) })).map((a) => [a.nombre, a]))
    const abrir = async (nombre) => {
      const a = dentro.get(nombre), datos = a && await a.abrir()
      if (!datos || datos.size !== a.tam || await crcDe(datos) !== a.crc) throw new Error('La copia está dañada.')
      return datos
    }
    if (!dentro.has('keepit.json')) throw new Error(NO)
    const j = JSON.parse(await (await abrir('keepit.json')).text())
    if (j?.keepit !== 1 || !j.recursos) throw new Error(j?.keepit > 1 ? 'Esa copia es de una versión más nueva de Serapeo.' : NO)
    return {
      carpetas: Array.isArray(j.carpetas) ? j.carpetas : [], bajados: Array.isArray(j.bajados) ? j.bajados : [],
      perfiles: Object.entries(j.perfiles || {}).map(([k, p]) => [k, perfil(p)]).filter(([k, p]) => p && /^perfil-[^/]+\/./.test(k)),
      recursos: Object.entries(j.recursos).map(([k, r]) => [k, limpiar(r, etiquetas)]).filter(([k, r]) => r && /^recurso-[0-9a-f-]{36}$/.test(k)),
      async vista(clave) {
        const v = {}
        for (const parte of ['portada', 'media']) {
          const tipo = j.vistas?.[clave]?.[parte]
          if (typeof tipo === 'string') { const b = await abrir(`vistas/${clave}.${parte}`); v[parte] = b.slice(0, b.size, tipo) }
        }
        return v.portada || v.media ? v : null
      },
    }
  }

  return { csv, crear, leer }
})()
if (typeof module !== 'undefined') module.exports = COPIA
