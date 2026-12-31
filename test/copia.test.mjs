import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const pedir = createRequire(import.meta.url), C = pedir('../extension/copia.js'), M = pedir('../extension/medios.js'), Z = pedir('../extension/zip.js'), CIFRAS = pedir('../extension/cifras.js')
const K = (n) => `recurso-00000000-0000-4000-8000-00000000000${n}`
const datos = {
  carpetas: ['General', 'Ideas'], bajados: ['a'], activa: 'Ideas', iconos: {},
  [K(1)]: { nombre: 'uno.png', tipo: 'imagen', carpeta: 'Ideas', fecha: 5, marcador: true, vistas: 1200, etiquetas: ['Gancho'], nota: 'mira; "esto"\nluego', vistaLocal: true, id: 77 },
  'perfil-tiktok.com/@ana': { nombre: 'ana', url: 'https://www.tiktok.com/@ana', desde: 1, tocado: 2, vistos: ['a', 3], viendo: [] },
  [K(2)]: { nombre: '=1+1', tipo: 'texto', carpeta: 'General', fecha: 6, extracto: 'hola' },
}

test('csv: columnas, comillas, saltos y nada que Excel ejecute', () => {
  const t = C.csv([datos[K(1)], datos[K(2)]])
  assert.ok(t.startsWith('\ufeffNombre;Tipo;Carpeta;'))
  assert.ok(t.includes('uno.png;imagen;Ideas;Gancho;"mira; ""esto""\nluego";;1200;'))
  assert.ok(t.includes("\r\n'=1+1;texto;"))
})

test('copia: ida y vuelta con sus vistas, sin el id de descarga de este Chrome', async () => {
  const zip = await C.crear(datos, async () => ({ portada: new Blob(['png'], { type: 'image/png' }) }))
  const r = await C.leer(zip, M.etiquetas)
  assert.deepEqual(r.carpetas, ['General', 'Ideas']); assert.deepEqual(r.bajados, ['a'])
  assert.deepEqual(r.perfiles, [['perfil-tiktok.com/@ana', { nombre: 'ana', url: 'https://www.tiktok.com/@ana', desde: 1, tocado: 2, vistos: ['a'], viendo: [] }]])
  const uno = Object.fromEntries(r.recursos)[K(1)]
  assert.equal(uno.vistas, 1200); assert.deepEqual(uno.etiquetas, ['Gancho']); assert.equal(uno.nota, datos[K(1)].nota)
  assert.equal(uno.id, undefined); assert.equal(uno.vistaLocal, undefined)
  const v = await r.vista(K(1))
  assert.equal(v.portada.type, 'image/png'); assert.equal(await v.portada.text(), 'png')
  assert.equal(await r.vista(K(2)), null)
})

test('copia: rechaza lo que no es suyo, lo dañado y los campos que no conoce', async () => {
  await assert.rejects(C.leer(new Blob(['hola']), M.etiquetas), /no es una copia/)
  const hacer = (j) => { const b = new TextEncoder().encode(JSON.stringify(j)); return Z.crear([{ nombre: 'keepit.json', crc: Z.crc32(0, b), datos: b }]) }
  await assert.rejects(C.leer(hacer({ otra: 1 }), M.etiquetas), /no es una copia/)
  await assert.rejects(C.leer(hacer({ keepit: 2, recursos: {} }), M.etiquetas), /más nueva/)
  const r = await C.leer(hacer({ keepit: 1, recursos: { malo: datos[K(1)], [K(3)]: { nombre: 'x', tipo: 'raro' }, [K(4)]: { nombre: 'x', tipo: 'video', vistas: 'muchas', cosa: 1, etiquetas: ['a', 'A'] } } }), M.etiquetas)
  assert.deepEqual(r.recursos.map(([k]) => k), [K(4)])
  assert.deepEqual([r.recursos[0][1].vistas, r.recursos[0][1].cosa, r.recursos[0][1].etiquetas], [undefined, undefined, ['a']])
  const bytes = new Uint8Array(await (await C.crear(datos, async () => ({ portada: new Blob(['png-largo']) }))).arrayBuffer())
  bytes[Buffer.from(bytes).indexOf('png-largo')] ^= 1
  await assert.rejects((await C.leer(new Blob([bytes]), M.etiquetas)).vista(K(1)), /dañada/)
})

test('perfiles: una visita dura media hora y lo nuevo es lo publicado desde la anterior', () => {
  assert.deepEqual(M.perfilDe('https://www.instagram.com/NASA/reels/'), { clave: 'perfil-instagram.com/nasa', nombre: 'NASA', url: 'https://www.instagram.com/NASA' })
  assert.equal(M.perfilDe('https://m.youtube.com/channel/UCx1/videos').clave, 'perfil-youtube.com/channel/ucx1')
  assert.equal(M.perfilDe('https://www.instagram.com/p/ABCdef/'), null)
  const D = 864e5, t = 100 * D
  let p = { desde: t, tocado: t, vistos: ['a', 'b'], viendo: ['a', 'b'] }
  p = M.visitar(p, ['b', 'c'], t + 6e5)
  assert.equal(p.desde, t); assert.deepEqual(p.viendo, ['a', 'b', 'c']); assert.deepEqual(p.vistos, ['a', 'b'])
  p = M.visitar(p, ['d', 'c'], t + 5 * D)
  assert.equal(p.desde, t + 6e5); assert.deepEqual(p.vistos, ['a', 'b', 'c']); assert.deepEqual(p.viendo, ['d', 'c'])
  const ids = (items) => M.nuevas(items, p).map((i) => i.post)
  assert.deepEqual(ids([{ post: 'd', fecha: t + 4 * D }, { post: 'viejo', fecha: t - 30 * D }, { post: 'c', fecha: t + D }, { fecha: t + 4 * D }]), ['d'])
  assert.deepEqual(ids([{ post: 'd', n: 1 }, { post: 'c', n: 2 }, { post: 'z', n: 3 }]), ['d'], 'sin fecha, solo lo que va antes de lo ya visto')
})

test('etiquetas y autor', () => {
  assert.deepEqual(M.etiquetas([' #Gancho ', 'gancho', '', 'dos  palabras', null]), ['Gancho', 'dos palabras'])
  for (const [u, a] of [['https://www.tiktok.com/@nasa/video/7300000000000000000', 'nasa'], ['https://x.com/NASA/status/99', 'NASA'], ['https://www.instagram.com/nasa/', 'nasa'], ['https://www.instagram.com/nasa/reel/ABCdef/', 'nasa'],
    ['https://www.instagram.com/p/ABCdef/', ''], ['https://www.instagram.com/explore/', ''], ['https://www.youtube.com/@NASA/videos', 'NASA'], ['https://www.youtube.com/watch?v=aqz-KE-bpKQ', ''], ['https://blog.example/ana/p/1', '']]) assert.equal(M.autorDe(u), a, u)
  for (const [a, b] of [['ana.lopez', 'ana.lopez'], ['../Ana: "x"', '_Ana_ _x_'], [' ..', ''], [undefined, ''], ['CON', '_CON'], ['Ana 🎬 López', 'Ana 🎬 López']]) assert.equal(M.carpetaAutor(a), b, a)
  const uno = (o) => CIFRAS.extraer(JSON.stringify(o), 'www.instagram.com')[0].autor
  assert.equal(uno({ code: 'Cx1abc', like_count: 5, user: { username: 'ana' } }), 'ana')
  assert.equal(uno({ id: '7300000000000000000', stats: { playCount: 1 }, author: { uniqueId: 'luz' } }), 'luz')
  assert.deepEqual(M.resultados({ vistas: 10, likes: 0, comentarios: 'x', fecha: 5, autor: 'ana', url: 'y' }), { vistas: 10, publicado: 5, autor: 'ana' })
})
