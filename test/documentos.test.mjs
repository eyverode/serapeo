import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const D = createRequire(import.meta.url)('../extension/documentos.js'), M = createRequire(import.meta.url)('../extension/medios.js'), C = createRequire(import.meta.url)('../extension/captura.js')
const ID = '195j9eDD3ccgjQRttHhJPymLJUCOUjs-jmwTrekvdjFE'
const primera = (u) => D.deEnlace(u)?.formatos[0]

test('Google: exporta cada tipo, con la cuenta y la hoja abiertas', () => {
  assert.deepEqual(primera(`https://docs.google.com/document/d/${ID}/edit?tab=t.0`), ['pdf', [`https://docs.google.com/document/d/${ID}/export?format=pdf`]])
  assert.equal(primera(`https://docs.google.com/document/u/1/d/${ID}/edit`)[1][0], `https://docs.google.com/document/u/1/d/${ID}/export?format=pdf`)
  const hoja = D.deEnlace(`https://docs.google.com/spreadsheets/d/${ID}/edit?gid=7#gid=7`)
  assert.deepEqual(hoja.formatos.map(([x]) => x), ['xlsx', 'pdf', 'csv', 'ods'])
  assert.match(hoja.formatos[2][1][0], /format=csv&gid=7$/)
  assert.equal(primera(`https://docs.google.com/presentation/d/${ID}/edit`)[1][0], `https://docs.google.com/presentation/d/${ID}/export/pdf`)
  assert.equal(D.deEnlace('https://docs.google.com/document/u/0/'), null)
  assert.equal(D.deEnlace(`https://docs.google.com/document/d/e/2PACX-${ID}/pub`), null)
})
test('Drive: el archivo tal cual y, si nació en Google, su versión para bajar', () => {
  const [ext, us] = primera(`https://drive.google.com/file/d/${ID}/view?usp=sharing`)
  assert.equal(ext, '')
  assert.equal(us[0], `https://drive.usercontent.google.com/download?id=${ID}&export=download&confirm=t`)
  assert.equal(us.length, 4)
  assert.equal(D.deEnlace(`https://drive.google.com/open?id=${ID}`).clave, ID)
  assert.equal(D.deEnlace(`https://drive.google.com/drive/folders/${ID}`), null)
})
test('Scribd y SlideShare se arman desde su página; un libro de Scribd no', () => {
  assert.equal(D.deEnlace('https://es.scribd.com/document/603408794/Manual-Excel-Basico').modo, 'paginas')
  assert.equal(D.deEnlace('https://www.scribd.com/document/603408794/Manual-Excel-Basico').nombre, 'Manual Excel Basico')
  assert.equal(D.deEnlace('https://www.scribd.com/book/12345/Un-libro'), null)
  assert.equal(D.deEnlace('https://www.slideshare.net/slideshow/python-basics-59573634/59573634').modo, 'laminas')
  assert.equal(D.deEnlace('https://www.slideshare.net/search?q=x'), null)
})
test('otros sitios, visores y archivos sueltos', () => {
  assert.match(primera('https://www.dropbox.com/scl/fi/abc/Plan.pdf?rlkey=x&dl=0')[1][0], /rlkey=x&dl=1$/)
  assert.equal(primera('https://github.com/a/b/blob/main/docs/x.pdf')[1][0], 'https://github.com/a/b/raw/main/docs/x.pdf')
  assert.equal(D.deEnlace('https://github.com/a/b/blob/main/x.js'), null)
  assert.equal(primera('https://arxiv.org/abs/1706.03762')[1][0], 'https://arxiv.org/pdf/1706.03762')
  assert.equal(D.deEnlace('https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fx.org%2Fa.docx').formatos[0][0], 'docx')
  assert.equal(D.deEnlace('https://x.org/pdfjs/web/viewer.html?file=%2Fd%2Fa.pdf').formatos[0][1][0], 'https://x.org/d/a.pdf')
  assert.equal(D.deEnlace('https://x.org/Informe%20final.PDF?v=2').nombre, 'Informe final.PDF')
  for (const u of ['https://x.org/a.exe', 'https://x.org/a.html', 'https://es.wikipedia.org/wiki/Archivo:x.pdf', 'javascript:alert(1)', 'file:///c:/a.pdf', '']) assert.equal(D.deEnlace(u), null, u)
})
test('nombre: el del servidor, con extensión segura', () => {
  assert.equal(D.nombreServidor(`attachment; filename="DocsAPI.pdf"; filename*=UTF-8''Docs%20API%20%C3%B1.pdf`), 'Docs API ñ.pdf')
  assert.equal(D.nombreServidor('attachment; filename=plan.docx'), 'plan.docx')
  const n = (...a) => D.nombreFinal(...a, M.limpio)
  assert.equal(n('Acta', 'application/pdf', ''), 'Acta.pdf')
  assert.equal(n('datos.npz', 'application/zip', ''), 'datos.npz')
  assert.equal(n('virus.exe', 'application/octet-stream', ''), 'virus.exe.bin')
  assert.equal(n('../../a/b', '', 'pdf'), 'a-b.pdf')
  assert.equal(n('Informe.docx', '', 'pdf'), 'Informe.pdf')
})
test('comprobar: una página de aviso no es un archivo', async (t) => {
  const pagina = { ok: true, status: 200, url: 'https://x', body: null, headers: new Headers({ 'content-type': 'text/html' }) }
  const pdf = { ...pagina, headers: new Headers({ 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="a.pdf"' }) }
  t.mock.method(globalThis, 'fetch', async (u) => (u.includes('bien') ? pdf : pagina))
  assert.equal((await D.comprobar(['https://mal', 'https://bien'])).nombre, 'a.pdf')
  await assert.rejects(D.comprobar(['https://mal']), /iniciar sesión/)
})
test('el PDF lleva el texto invisible, con acentos', async () => {
  const b = await C.pdf([{ jpeg: new Blob(['x']), ancho: 100, alto: 100, dpr: 1, texto: [{ t: 'Año “2026”', x: 10, y: 10, w: 50, h: 10 }] }])
  const s = await b.text()
  assert.match(s, /3 Tr/); assert.match(s, /<41f16f20933230323694>/); assert.match(s, /WinAnsiEncoding/)
})
