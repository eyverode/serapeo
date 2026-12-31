import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const requerir = createRequire(import.meta.url), D = requerir('../extension/documentos.js'), C = requerir('../extension/captura.js'), P = requerir('../extension/pptx.js'), Z = requerir('../extension/zip.js')

test('rango entiende páginas sueltas, tramos y tramos abiertos', () => {
  assert.deepEqual(D.rango('', 3), [0, 1, 2])
  assert.deepEqual(D.rango('1-3, 5', 9), [0, 1, 2, 4])
  assert.deepEqual(D.rango('3 - 1; 2', 9), [0, 1, 2], 'al revés, con espacios y repetidas')
  assert.deepEqual(D.rango('8-', 9), [7, 8])
  assert.deepEqual(D.rango('–2', 9), [0, 1], 'con raya')
  for (const malo of ['x', '99', '-', '1.5', '0']) assert.equal(D.rango(malo, 9), null, malo)
})

test('cada sitio con su clave, su modo y sus formatos', () => {
  const f = (u) => { const d = D.deEnlace(u); return d && [d.clave, d.modo, d.formatos.map(([x]) => x).join()] }
  assert.deepEqual(f('https://es.slideshare.net/slideshow/algo-bueno/1234'), ['slideshare:1234', 'laminas', 'pdf,pptx,zip'])
  assert.deepEqual(f('https://www.scribd.com/document/55/Manual'), ['scribd:55', 'paginas', 'pdf,zip,txt'])
  assert.deepEqual(f('https://issuu.com/Casa/docs/dise_o'), ['issuu:casa/dise_o', 'laminas', 'pdf,pptx,zip'])
  assert.deepEqual(f('https://uni.academia.edu/37543/Un_titulo'), ['academia:37543', 'adjunto', 'pdf'])
  for (const no of ['https://issuu.com/casa', 'https://www.academia.edu/search?q=x', 'https://www.academia.edu/people/3']) assert.equal(f(no), null, no)
})

test('contar encuentra cuántas páginas hay sin pedirlas todas', async () => {
  for (const n of [0, 1, 2, 7, 64, 65, 333]) { let veces = 0; assert.equal(await D.contar(async (k) => (veces++, k <= n)), n); assert.ok(veces < 22, `${veces} preguntas para ${n}`) }
  assert.equal(await D.contar(async () => true), 1000)
})

test('Issuu: su propia ficha, nunca la de un documento recomendado', () => {
  const ficha = (url, id, n) => `{\\"docUrl\\":\\"${url}\\",\\"documentId\\":\\"${id}\\",\\"pageCount\\":${n},\\"publishDate\\":{\\"year\\":2025}}`
  const texto = `self.__next_f.push([1,"[${ficha('otra/docs/ajena', '1-aa', 9)},${ficha('casa/docs/dise_o', '2-bb', 3)}]"])`
  const doc = { scripts: [{ textContent: 'nada' }, { textContent: texto }], querySelector: () => null, querySelectorAll: () => [] }
  globalThis.DOMParser = class { parseFromString() { return doc } }
  const d = D.deHtml('https://issuu.com/Casa/docs/dise_o', '')
  assert.deepEqual([d.paginas, d.laminas.length, d.laminas[2][0]], [3, 3, 'https://image.isu.pub/2-bb/jpg/page_3.jpg'])
  assert.equal(D.deHtml('https://issuu.com/casa/docs/no_esta', ''), null)
})

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc2, 0, 17, 8, 0x04, 0x80, 0x08, 0, 3, 1, 0x22, 0, 0xff, 0xd9])
test('medirJpeg lee la medida de la cabecera, también en progresivo', () => {
  assert.deepEqual(C.medirJpeg(jpeg), { alto: 1152, ancho: 2048, colores: 3 })
  assert.equal(C.medirJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null)
  assert.equal(C.medirJpeg(jpeg.slice(0, 9)), null, 'cortado')
})

test('el PPTX lleva una diapositiva por hoja y escapa el título', async () => {
  const hoja = { jpeg: new Blob([jpeg]), crc: Z.crc32(0, jpeg), ancho: 2048, alto: 1152, num: 4 }, xs = await Z.leer(P.crear([hoja, hoja], 'A & <B>'))
  const nombres = xs.map((x) => x.nombre), leer = async (n) => (await xs[nombres.indexOf(n)].abrir()).text()
  assert.equal(nombres[0], '[Content_Types].xml')
  assert.equal(nombres.filter((n) => /slides\/slide\d+\.xml$/.test(n)).length, 2)
  assert.match(await leer('ppt/presentation.xml'), /sldSz cx="12192000" cy="6858000"/)
  assert.match(await leer('ppt/slides/slide1.xml'), /descr="A &amp; &lt;B&gt; 4"/)
})
