import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const C = createRequire(import.meta.url)('../extension/cifras.js')
const uno = (o, host) => C.extraer(JSON.stringify({ data: { lista: [{ node: o }] } }), host)[0]

test('Instagram: cifras, fecha y el mayor archivo de cada hoja del carrusel', () => {
  const foto = (n) => ({ media_type: 1, image_versions2: { candidates: [{ width: 640, url: `https://cdn.x/${n}-s.jpg` }, { width: 1440, height: 1800, url: `https://cdn.x/${n}.jpg` }] } })
  const r = uno({ code: 'Cx1abc', like_count: 50, comment_count: 4, taken_at: 1766000000, media_type: 8, carousel_media: [foto('a'), { ...foto('b'), media_type: 2, video_versions: [{ width: 720, url: 'https://cdn.x/b.mp4' }] }] }, 'www.instagram.com')
  assert.equal(r.id, 'Instagram:Cx1abc'); assert.equal(r.likes, 50); assert.equal(r.fecha, 1766000000000)
  assert.deepEqual(r.medios.map((m) => [m.tipo, m.url]), [['imagen', 'https://cdn.x/a.jpg'], ['video', 'https://cdn.x/b.mp4']])
  const reel = uno({ code: 'Dx1abc', play_count: 9000, media_type: 2, image_versions2: foto('c').image_versions2 }, 'www.instagram.com') || uno({ code: 'Dx1abc', like_count: 1, play_count: 9000, media_type: 2, image_versions2: foto('c').image_versions2 }, 'www.instagram.com')
  assert.equal(reel.vistas, 9000); assert.equal(reel.video, true); assert.equal(reel.medios, undefined, 'la portada de un reel no pasa por foto')
})

test('TikTok, X, Pinterest y Facebook', () => {
  assert.deepEqual(uno({ id: '7300000000000000000', createTime: 1766000000, statsV2: { playCount: '1200', diggCount: '30', commentCount: '2', shareCount: '1', collectCount: '7' } }),
    { id: 'TikTok:7300000000000000000', vistas: 1200, likes: 30, comentarios: 2, compartidos: 1, guardados: 7, fecha: 1766000000000 })
  assert.equal(uno({ id: '7300000000000000000', stats: { playCount: 1 }, video: { duration: 72 } }).duracion, 72)
  const x = uno({ rest_id: '99', views: { count: '500' }, legacy: { favorite_count: 9, retweet_count: 2, quote_count: 1, created_at: 'Wed Dec 17 19:33:20 +0000 2025', extended_entities: { media: [
    { type: 'video', media_url_https: 'https://pbs.twimg.com/p.jpg', video_info: { variants: [{ url: 'https://v.x/pl.m3u8' }, { bitrate: 256, url: 'https://v.x/s.mp4' }, { bitrate: 2176, url: 'https://v.x/g.mp4' }] } },
    { type: 'photo', media_url_https: 'https://pbs.twimg.com/media/A.jpg' }] } } })
  assert.equal(x.vistas, 500); assert.equal(x.compartidos, 3); assert.equal(x.fecha, Date.UTC(2025, 11, 17, 19, 33, 20))
  assert.deepEqual(x.medios.map((m) => m.url), ['https://v.x/g.mp4', 'https://pbs.twimg.com/media/A.jpg?name=orig'])
  const p = uno({ id: '123456789', repin_count: 8, images: { orig: { url: 'https://i.pinimg.com/originals/a.png', width: 2000, height: 3000 } } })
  assert.equal(p.guardados, 8); assert.equal(p.medios[0].ancho, 2000)
  const f = C.extraer('{"a":{"id":"1234567890","play_count":77,"creation_time":1766000000}}\n{"b":1}', 'www.facebook.com')
  assert.deepEqual(f, [{ id: 'Facebook:1234567890', vistas: 77, fecha: 1766000000000 }])
})

test('lo que no es una publicación, o viene roto, no hace nada', () => {
  for (const t of ['', '{', '[]', 'null', '{"like_count":', '{"code":"<script>","like_count":3}', '{"legacy":null,"favorite_count":1}']) assert.deepEqual(C.extraer(t, 'x.com'), [], t)
})

test('la duración, donde cada red la pone', () => {
  const mpd = '<MPD type="static" mediaPresentationDuration="PT1M31.5S" x="">'
  assert.equal(uno({ code: 'Cx1abc', like_count: 1, media_type: 2, video_dash_manifest: mpd }, 'www.instagram.com').duracion, 91.5)
  assert.equal(uno({ code: 'Cx1abc', like_count: 1, product_type: 'clips' }, 'www.instagram.com').video, true)
  const hoja = uno({ code: 'Cx1abc', like_count: 1, carousel_media: [{ media_type: 2, video_duration: 9, video_versions: [{ width: 1, url: 'https://cdn.x/b.mp4' }] }] }, 'www.instagram.com')
  assert.equal(hoja.duracion, undefined); assert.equal(hoja.medios[0].duracion, 9)
  assert.equal(uno({ rest_id: '9', legacy: { favorite_count: 1, extended_entities: { media: [{ type: 'video', video_info: { duration_millis: 34500, variants: [{ bitrate: 1, url: 'https://v.x/a.mp4' }] } }] } } }).medios[0].duracion, 34.5)
  const reel = C.extraer(JSON.stringify({ node: { id: 'Uzpf', creation_time: 1797289211, short_form_video_context: { play_count_reduced: '813\u00a0mil', video: { id: '1189975827302769', playable_duration_in_ms: 19690 } } } }), 'www.facebook.com')
  assert.deepEqual(Object.assign({}, ...reel), { id: 'Facebook:1189975827302769', vistas: 813000, fecha: 1797289211000, video: true, duracion: 19.69 })
})
