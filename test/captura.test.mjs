import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const C = createRequire(import.meta.url)('../extension/captura.js')

test('paradas: cubren la página entera, en orden, y reparten doce por escena', () => {
  assert.deepEqual(C.paradas(500, 800).map((p) => p.y), [0], 'una página corta, una foto')
  const p = C.paradas(2500, 800, [{ inicio: 800, fin: 1700 }])
  assert.deepEqual(p.filter((x) => x.une).map((x) => x.y), [0, 800, 1600, 1700])
  assert.equal(p.flatMap((x) => x.de).length, 12)
  assert.deepEqual(p.map((x) => x.y), p.map((x) => x.y).sort((a, b) => a - b))
  assert.ok(p.every((x) => x.y <= 1700))
})

test('movimiento: solo lo que cambia, y distingue el vídeo que mueve el scroll', () => {
  const toma = (y, opacity, parado) => ({ y, estado: { elementos: [{ ruta: '#a', transform: 'none', opacity, clipPath: 'none', filter: 'none' }, { ruta: 'p', transform: 'none', opacity: '1', clipPath: 'none', filter: 'none' }], videos: [{ src: 'v.mp4', tiempo: y / 100, parado, dura: 5 }] } })
  const m = C.movimiento([toma(100, '0', true), toma(200, '1', true)])
  assert.deepEqual(m.elementos, [{ elemento: '#a', opacity: ['0', '1'] }]); assert.deepEqual(m.alturas, [100, 200]); assert.equal(m.videos[0].conScroll, true)
  assert.equal(C.movimiento([toma(100, '0', false), toma(200, '1', false)]).videos[0].conScroll, false)
  assert.deepEqual(C.movimiento([]), { alturas: [], elementos: [], videos: [] })
})

test('pdf: cada objeto está donde dice la tabla', async () => {
  const b = await C.pdf([1, 2].map(() => ({ jpeg: new Uint8Array([255, 216, 255, 217]), ancho: 100, alto: 200, dpr: 2 })))
  const t = Buffer.from(await b.arrayBuffer()).toString('latin1'), xref = Number(t.match(/startxref\n(\d+)/)[1])
  assert.equal(t.slice(xref, xref + 4), 'xref')
  const sitios = [...t.slice(xref).matchAll(/^(\d{10}) 00000 n/gm)].map((m) => Number(m[1]))
  assert.equal(sitios.length, 8)
  sitios.forEach((s, i) => assert.ok(t.slice(s).startsWith(`${i + 1} 0 obj`), `objeto ${i + 1}`))
  assert.match(t, /MediaBox\[0 0 37\.50 75\.00\]/)
})
