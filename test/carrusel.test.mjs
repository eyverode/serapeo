import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

test('el carrusel abierto de Instagram sale entero aunque el documento no lo tenga cargado', () => {
  const foto = (n) => ({ image_versions2: { candidates: [{ url: `https://scontent.cdninstagram.com/v/${n}.jpg?s=1`, width: 1080, height: 1350 }] } })
  const video = { media_type: 2, video_versions: [{ url: 'https://scontent.cdninstagram.com/v/c.mp4', width: 720 }], ...foto('c') }
  const json = JSON.stringify({ items: [{ code: 'ABCDE12345', like_count: 3, carousel_media: [foto('a'), foto('b'), video] }] })
  const href = 'https://www.instagram.com/p/ABCDE12345/'
  const nada = () => {}
  const ctx = vm.createContext({
    URL, console, setTimeout, innerWidth: 1200, innerHeight: 800, location: new URL(href), addEventListener: nada,
    document: { title: '', images: [], body: null, documentElement: { scrollTop: 0 }, addEventListener: nada, elementFromPoint: () => null,
      querySelectorAll: (s) => (s === 'script[type="application/json"]' ? [{ textContent: json }] : []) },
  })
  const correr = (f) => vm.runInContext(readFileSync(new URL(`../extension/${f}`, import.meta.url), 'utf8'), ctx)
  for (const f of ['medios.js', 'documentos.js', 'cifras.js', 'cosecha.js']) correr(f)
  const { items } = correr('recolector.js')
  assert.deepEqual(Array.from(items, (i) => [i.parte, i.tipo, i.foco]), [[1, 'imagen', true], [2, 'imagen', true], [3, 'video', true]])
})
