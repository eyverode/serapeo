// Arma los dos paquetes en dist/: serapeo.zip (la web, con el motor, sin lo que instalar.py genera en cada equipo) y serapeo-tienda.zip (Chrome Web Store: sin `key`, sin motor y sin los sitios que no admite).
// Uso: node tienda.mjs
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const RAIZ = dirname(fileURLToPath(import.meta.url)), EXT = join(RAIZ, 'extension'), ZIP = createRequire(import.meta.url)('./extension/zip.js')
const SUELTOS = readdirSync(EXT).filter((f) => /\.(js|css|html|json)$/.test(f))
// La tienda no admite programas: la instalación del motor va solo en la edición completa.
const INSTALACION = ['instalador.js', 'instalar.css', 'instalar.html', 'instalar.js']
const de = (carpeta) => readdirSync(join(EXT, carpeta), { withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${carpeta}/${f.name}`)
const comunes = [...SUELTOS.filter((f) => !INSTALACION.includes(f)), ...de('fonts'), ...de('iconos')]

/** Lo que cambia en la edición de la tienda. */
export function paraTienda(nombre, datos) {
  if (nombre === 'manifest.json') {
    const m = JSON.parse(datos)
    delete m.key // la tienda pone la suya
    for (const c of m.content_scripts) if (c.matches.includes('https://*/*')) c.exclude_matches = ['youtube.com', 'youtube-nocookie.com'].map((h) => `*://*.${h}/*`)
    return JSON.stringify(m, null, 2)
  }
  if (nombre === 'panel.html') return String(datos).replace('TikTok, YouTube, X', 'TikTok, X')
  if (nombre === 'medios.js') {
    const t = String(datos), cambiado = t.replace('const TIENDA = false', 'const TIENDA = true')
    if (t === cambiado) throw new Error('medios.js ya no tiene «const TIENDA = false»')
    return cambiado
  }
  return datos
}

export async function empaquetar(nombres, cambiar = (_, d) => d) {
  const archivos = nombres.map((nombre) => { const datos = Buffer.from(cambiar(nombre, readFileSync(join(EXT, nombre)))); return { nombre, crc: ZIP.crc32(0, datos), datos: new Blob([datos]) } })
  return Buffer.from(await ZIP.crear(archivos).arrayBuffer())
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(join(RAIZ, 'dist'), { recursive: true })
  for (const [nombre, datos] of [['serapeo.zip', await empaquetar([...comunes, ...INSTALACION, ...['instalar.bat', 'instalar.sh', 'instalar.py', 'motor.py'].map((f) => `motor/${f}`)])], ['serapeo-tienda.zip', await empaquetar(comunes, paraTienda)]]) {
    writeFileSync(join(RAIZ, 'dist', nombre), datos)
    console.log(nombre, datos.length)
  }
}
