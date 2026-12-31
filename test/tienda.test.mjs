import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { paraTienda } from '../tienda.mjs'

const leer = (f) => readFileSync(new URL(`../extension/${f}`, import.meta.url), 'utf8')
const medios = (codigo) => { const module = { exports: {} }; new Function('module', codigo)(module); return module.exports }

test('la edición de la tienda no baja de YouTube y la de la web, sí', () => {
  const web = medios(leer('medios.js')), tienda = medios(paraTienda('medios.js', leer('medios.js')))
  for (const u of ['https://www.youtube.com/watch?v=abc', 'https://youtu.be/abc', 'https://m.youtube.com/shorts/abc', 'https://www.youtube-nocookie.com/embed/abc']) {
    assert.equal(web.plataforma(u)?.nombre, 'YouTube'); assert.equal(web.vetada(u), false)
    assert.equal(tienda.plataforma(u), null); assert.equal(tienda.vetada(u), true)
  }
  assert.equal(tienda.vetada('https://noesyoutube.com/'), false)
  assert.equal(tienda.plataforma('https://vimeo.com/123')?.nombre, 'Vimeo')
  assert.ok(!/youtube/i.test(paraTienda('panel.html', leer('panel.html'))))
  const m = JSON.parse(paraTienda('manifest.json', leer('manifest.json')))
  assert.equal(m.key, undefined); assert.ok(JSON.parse(leer('manifest.json')).key)
  assert.equal(m.content_scripts.filter((c) => c.exclude_matches?.includes('*://*.youtube.com/*')).length, 2)
})

test('«Bloquear sitios +18» viene apagado y, encendido, corta por palabras y dominios genéricos', async () => {
  const M = medios(leer('medios.js')), si = ['https://example.xxx/a', 'https://www.videosporn.example/', 'https://free-xxx.example/', 'https://cdn.hentai.example/a.mp4']
  const no = ['https://www.pornic.fr/', 'https://www.xxxlutz.de/', 'https://www.essex.ac.uk/', 'https://example.com/porn', 'https://www.youtube.com/watch?v=abc']
  assert.ok(![...si, ...no].some(M.vetada), 'de fábrica no bloquea nada')
  let avisar
  globalThis.chrome = { storage: { local: { get: async () => ({ sinAdultos: true }) }, onChanged: { addListener: (f) => { avisar = f } } } }
  try {
    await M.seguirAdultos()
    assert.deepEqual([...si, ...no].filter(M.vetada), si)
    assert.match(M.motivo(si[0]), /Ajustes/)
    avisar({ sinAdultos: { newValue: false } }, 'local')
    assert.ok(![...si, ...no].some(M.vetada), 'al apagarlo, todo vuelve')
  } finally { delete globalThis.chrome }
})

test('el motor admite la edición de la web y la de la tienda', () => {
  const huella = createHash('sha256').update(Buffer.from(JSON.parse(leer('manifest.json')).key, 'base64')).digest('hex').slice(0, 32)
  const web = [...huella].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('')
  const admitidas = leer('motor/instalar.py').match(/^EXTENSIONES = \(([^]*?)^\)/m)[1].match(/'[a-p]{32}'/g)
  assert.deepEqual(admitidas, [`'${web}'`, "'liapkhpdilkdphjfdbbnbnlbhcndjicp'"])
})
