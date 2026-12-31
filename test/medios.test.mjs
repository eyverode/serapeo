import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const M = createRequire(import.meta.url)('../extension/medios.js')

test('mejorSrcset elige la más grande por ancho o densidad', () => {
  assert.equal(M.mejorSrcset('a.jpg 320w, b.jpg 1080w, c.jpg 640w'), 'b.jpg')
  assert.equal(M.mejorSrcset('a.jpg 1x, b.jpg 2x'), 'b.jpg')
  assert.equal(M.mejorSrcset('https://x.com/a,b.jpg 640w, https://x.com/c.jpg 1440w'), 'https://x.com/c.jpg')
  assert.equal(M.mejorSrcset(''), '')
  assert.equal(M.mejorSrcset('https://t/20px-a.jpg?x=1 20w,https://t/960px-a.jpg?x=1 960w'), 'https://t/960px-a.jpg?x=1', 'comas sin espacio (Wikipedia)')
  assert.equal(M.mejorSrcset('a.jpg, b.jpg 2x'), 'b.jpg')
})

test('tipoDe distingue gif, vídeo e imagen', () => {
  assert.equal(M.tipoDe('https://x/a.GIF?x=1', 'img'), 'gif')
  assert.equal(M.tipoDe('https://x/a.jpg', 'img'), 'imagen')
  assert.equal(M.tipoDe('https://x/a.mp4', 'a'), 'video')
  assert.equal(M.tipoDe('https://video.twimg.com/tweet_video/abc.mp4', 'video'), 'gif')
  assert.equal(M.tipoDe('blob:https://x/123', 'video'), 'video')
  assert.equal(M.esStreaming('https://cdn.x/playlist.m3u8?t=1'), true)
  assert.equal(M.esStreaming('https://cdn.x/manifest.mpd'), true)
  assert.equal(M.esStreaming('blob:https://x/1'), true)
  assert.equal(M.esStreaming('https://cdn.x/v.mp4'), false)
})

test('plataforma reconoce las páginas que necesitan el motor', () => {
  assert.equal(M.plataforma('https://www.youtube.com/watch?v=abc')?.nombre, 'YouTube')
  assert.equal(M.plataforma('https://youtube.com/shorts/abc')?.nombre, 'YouTube')
  assert.equal(M.plataforma('https://youtu.be/abc')?.nombre, 'YouTube')
  assert.equal(M.plataforma('https://www.youtube.com/shorts/'), null, 'el feed sin clave aún no es un vídeo')
  assert.equal(M.plataforma('https://www.instagram.com/reel/Cx1/')?.nombre, 'Instagram')
  assert.equal(M.plataforma('https://www.instagram.com/usuario/p/Cx1/')?.nombre, 'Instagram')
  assert.equal(M.plataforma('https://www.tiktok.com/@a/video/123')?.nombre, 'TikTok')
  assert.equal(M.plataforma('https://x.com/a/status/123')?.nombre, 'X')
  assert.equal(M.plataforma('https://www.youtube.com/embed/abc123')?.nombre, 'YouTube', 'vídeos incrustados en cualquier web')
  assert.equal(M.plataforma('https://www.youtube-nocookie.com/embed/abc123')?.nombre, 'YouTube')
  assert.equal(M.plataforma('https://player.vimeo.com/video/123')?.nombre, 'Vimeo')
  assert.equal(M.plataforma('https://www.youtube.com/'), null)
  assert.equal(M.plataforma('https://www.instagram.com/usuario/'), null)
  assert.equal(M.plataforma('https://www.instagram.com/reels/audio/28113634171621323/'), null, 'la canción no es el reel')
  assert.equal(M.plataforma('javascript:alert(1)'), null)
})

test('esRedLocal: la página no puede hacer que se pidan URLs de la red interna', () => {
  for (const u of ['http://192.168.0.1/reiniciar?x=.jpg', 'http://localhost:8080/a.gif', 'http://127.0.0.1/a.png', 'http://10.0.0.5/a.jpg',
    'http://172.20.1.1/a.jpg', 'http://169.254.169.254/a.jpg', 'http://[::1]/a.jpg', 'http://router/a.jpg']) assert.equal(M.esRedLocal(u, 'example.com'), true, u)
  assert.equal(M.esRedLocal('https://cdn.example.com/a.jpg', 'example.com'), false)
  assert.equal(M.esRedLocal('http://172.32.0.1/a.jpg', 'example.com'), false)
  assert.equal(M.esRedLocal('http://192.168.0.1/foto.jpg', '192.168.0.1'), false, 'misma máquina que la página: permitido')
  assert.equal(M.esRedLocal('data:image/png;base64,AAAA', 'example.com'), false)
  for (const u of ['https://fda.gov/a.jpg', 'https://fcbarcelona.com/a.jpg', 'https://10.example.com/a.jpg', 'https://192.168.example.org/a.jpg'])
    assert.equal(M.esRedLocal(u, 'x.org'), false, `web pública: ${u}`)
  for (const u of ['http://[::ffff:127.0.0.1]/a.jpg', 'http://[::]/a.jpg', 'http://localhost./a.jpg', 'http://100.64.1.1/a.jpg',
    'http://metadata.google.internal/a.jpg', 'http://0x7f.1/a.jpg', 'http://[fd00::1]/a.jpg', 'http://[fe80::1]/a.jpg'])
    assert.equal(M.esRedLocal(u, 'x.org'), true, `red interna: ${u}`)
})

test('instagram: número de la publicación y sus MP4', () => {
  assert.deepEqual(M.instagram('https://www.instagram.com/reels/DceFNdVM-NG/?x=1'), { codigo: 'DceFNdVM-NG', id: '3971634836467344198' })
  assert.equal(M.instagram('https://www.instagram.com/p/ABC123/').id, '17522103')
  assert.equal(M.instagram('https://x.com/a/status/123'), null)
  const v = (n) => ({ video_versions: [{ width: 480, url: `https://cdn.x/${n}-s.mp4` }, { width: 1080, url: `https://cdn.x/${n}.mp4` }] })
  assert.deepEqual(M.videosInstagram({ items: [v('a')] }), ['https://cdn.x/a.mp4'])
  assert.deepEqual(M.videosInstagram({ items: [{ carousel_media: [v('a'), {}, v('b')] }] }), ['https://cdn.x/a.mp4', 'https://cdn.x/b.mp4'])
  for (const nada of [null, {}, { items: [] }, { items: [{}] }]) assert.deepEqual(M.videosInstagram(nada), [])
  const foto = { image_versions2: { candidates: [{ width: 320, url: 'https://cdn.x/s.jpg' }, { width: 1440, url: 'https://cdn.x/l.jpg' }] } }
  assert.deepEqual(M.mediosInstagram({ items: [{ carousel_media: [v('a'), foto] }] }), [{ tipo: 'video', url: 'https://cdn.x/a.mp4' }, { tipo: 'imagen', url: 'https://cdn.x/l.jpg' }])
})

test('videoDeMiniatura saca el vídeo de la dirección de su portada', () => {
  for (const u of ['https://i1.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg?a=1', 'https://i.ytimg.com/vi_webp/dQw4w9WgXcQ/mq1.webp', 'https://img.youtube.com/vi/dQw4w9WgXcQ/0.jpg']) assert.equal(M.videoDeMiniatura(u), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')
  for (const u of ['https://example.com/vi/dQw4w9WgXcQ/0.jpg', 'https://malytimg.com/vi/dQw4w9WgXcQ/0.jpg', 'https://i.ytimg.com/an/x.jpg', '']) assert.equal(M.videoDeMiniatura(u), '')
})

test('miniaturaYouTube da la portada máxima del vídeo', () => {
  assert.equal(M.miniaturaYouTube('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1'), 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg')
  assert.equal(M.miniaturaYouTube('https://youtu.be/dQw4w9WgXcQ'), 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg')
  assert.equal(M.miniaturaYouTube('https://example.com/'), '')
})

test('ordenar: primero lo abierto y visible, más cerca del centro, sin duplicados', () => {
  const r = M.ordenar([
    { url: 'resto', foco: false, visible: true, dist: 0, area: 9e5 },
    { url: 'slide2', foco: true, visible: false, dist: 600, area: 4e5 },
    { url: 'slide1', foco: true, visible: true, dist: 10, area: 4e5 },
    { url: 'slide1', foco: false, visible: true, dist: 10, area: 1 },
    { url: 'avatar', foco: true, visible: true, dist: 300, area: 900 },
  ])
  assert.deepEqual(r.map((i) => i.url), ['slide1', 'avatar', 'slide2', 'resto'])
  assert.equal(r[0].foco, true)
})

test('cubre: una portada encima del vídeo sí, una foto al lado no', () => {
  const caja = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height })
  const video = caja(0, 0, 600, 520)
  assert.equal(M.cubre(caja(0, 0, 600, 520), video), true)
  assert.equal(M.cubre(caja(-10, -10, 640, 560), video), true)
  assert.equal(M.cubre(caja(600, 0, 600, 520), video), false, 'la foto siguiente del carrusel')
  assert.equal(M.cubre(caja(0, 0, 300, 520), video), false, 'media portada no tapa el vídeo')
})

test('nombreArchivo saca un nombre seguro con extensión', () => {
  assert.equal(M.nombreArchivo('https://cdn.x/p/foto.jpg?sig=1', 'imagen', 0), 'foto.jpg')
  assert.equal(M.nombreArchivo('https://cdn.x/v/abc', 'video', 3), 'abc.mp4')
  assert.equal(M.nombreArchivo('https://cdn.x/', 'gif', 7), 'serapeo-7.gif')
  assert.equal(M.nombreArchivo('https://cdn.x/..%2F..%2Fmal%3A%2A.png', 'imagen', 1), '_._mal_.png')
  assert.equal(M.nombreArchivo('https://cdn.x/%E0%A4%A', 'imagen', 2), '_E0_A4_A.jpg')
  assert.equal(M.nombreArchivo('https://x/pago.bat', 'imagen', 1), 'pago.bat.jpg', 'extensiones ejecutables no')
  assert.equal(M.nombreArchivo('https://x/foto%E2%80%AEgpj.exe', 'imagen', 1), 'foto_gpj.exe.jpg', 'sin caracteres bidi')
  assert.equal(M.plataforma('https://pinterest.atacante.com/pin/1'), null, 'Pinterest solo en sus dominios')
  assert.equal(M.plataforma('https://www.pinterest.es/pin/123/')?.nombre, 'Pinterest')
})

test('original: las fotos de X se piden en su tamaño real', () => {
  assert.equal(M.original('https://pbs.twimg.com/media/Abc?format=jpg&name=small'), 'https://pbs.twimg.com/media/Abc?format=jpg&name=orig')
  for (const u of ['https://pbs.twimg.com/profile_images/1/a.jpg', 'https://cdn.x/a.jpg?name=small', 'data:image/png;base64,AA']) assert.equal(M.original(u), u)
})

test('originales: del tamaño reducido al original, con la copia de la página como respaldo', () => {
  const id = 'https://cdn.cosmos.so/b5b1e220-db8f-4904-9f18-0cb870020149'
  assert.deepEqual(M.originales(`${id}?format=webp&w=400`), [id, `${id}?format=webp&w=400`])
  assert.deepEqual(M.originales(id), [id], 'ya es el original')
  const primero = {
    'https://images.unsplash.com/photo-1?w=400&q=60': 'https://images.unsplash.com/photo-1',
    'https://i.pinimg.com/236x/68/89/bd/a.jpg': 'https://i.pinimg.com/originals/68/89/bd/a.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/P.jpg/330px-P.jpg': 'https://upload.wikimedia.org/wikipedia/commons/c/c5/P.jpg',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/P.jpg/500px-P.jpg?utm_source=x': 'https://upload.wikimedia.org/wikipedia/commons/7/79/P.jpg',
    'https://preview.redd.it/un-titulo-v0-abc123.jpg?width=640&s=f00': 'https://i.redd.it/abc123.jpg',
    'https://i.ytimg.com/vi/pvUy69I_Xuk/hq720.jpg?sqp=x': 'https://i.ytimg.com/vi/pvUy69I_Xuk/maxresdefault.jpg',
    'https://yt3.googleusercontent.com/ytc/AbC=s160-c-k': 'https://yt3.googleusercontent.com/ytc/AbC=s0',
    'https://web.x/_next/image?url=https%3A%2F%2Fcdn.cosmos.so%2Fabc%3Fw%3D400&w=640&q=75': 'https://cdn.cosmos.so/abc',
    'https://web.x/_next/image?url=%2Ffotos%2Fa.png&w=640&q=75': 'https://web.x/fotos/a.png',
    'https://web.x/cdn-cgi/image/width=300,quality=80/fotos/a.png': 'https://web.x/fotos/a.png',
    'https://web.x/wp-content/uploads/2026/a-300x200.jpg': 'https://web.x/wp-content/uploads/2026/a.jpg',
    'https://t.x/cdn/shop/files/a_400x.jpg?v=12&width=400': 'https://t.x/cdn/shop/files/a.jpg',
    'https://web.x/a.jpg?v=3&w=400': 'https://web.x/a.jpg?v=3',
    'https://res.cloudinary.com/demo/image/upload/w_300,c_fill/v1/a.jpg': 'https://res.cloudinary.com/demo/image/upload/v1/a.jpg',
  }
  for (const [de, a] of Object.entries(primero)) { const r = M.originales(de); assert.equal(r[0], a); assert.equal(r.at(-1), de) }
  const firmada = 'https://scontent.cdn.x/a.jpg?w=300&oh=abc&oe=1'
  assert.deepEqual(M.originales(firmada), [firmada], 'una dirección firmada no se toca: dejaría de valer')
  const interna = 'https://web.x/_next/image?url=http%3A%2F%2F192.168.0.1%2Freiniciar&w=640'
  assert.ok(!M.originales(interna).some((u) => u.startsWith('http://192')), 'nunca deduce direcciones de la red interna')
})

test('formato: por extensión, por tipo MIME o por el parámetro de X', () => {
  assert.equal(M.formato('https://x/a.JPEG?x=1'), 'jpg')
  assert.equal(M.formato('https://cdn.cosmos.so/abc'), '')
  assert.equal(M.formato('https://cdn.cosmos.so/abc', 'image/png; charset=x'), 'png')
  assert.equal(M.formato('https://pbs.twimg.com/media/A?format=png&name=orig'), 'png')
  assert.equal(M.formato('https://x/a', 'text/html'), '')
  assert.equal(M.formato('https://x/a.svg', 'image/svg+xml'), 'svg')
  assert.equal(M.nombreArchivo('https://cdn.cosmos.so/abc', 'imagen', 1, 'image/png'), 'abc.png')
  assert.equal(M.nombreArchivo('https://x/a.jpg', 'imagen', 1, 'image/webp'), 'a.webp')
})

test('numero y leerMetricas entienden las cifras en español e inglés', () => {
  for (const [t, n] of [['1.2M', 1.2e6], ['1,2 M', 1.2e6], ['3.4K', 3400], ['12 mil', 12000], ['1.234.567', 1234567], ['1,234', 1234], ['987', 987], ['2,5 mill.', 2.5e6], ['hola', 0], ['', 0]]) assert.equal(M.numero(t), n, t)
  const hoy = Date.UTC(2026, 11, 23)
  assert.deepEqual(M.leerMetricas('10:32\n1.2M views\n3 days ago', hoy), { vistas: 1.2e6, fecha: hoy - 3 * 864e5 })
  assert.deepEqual(M.leerMetricas('12 mil visualizaciones · hace 2 semanas', hoy), { vistas: 12000, fecha: hoy - 14 * 864e5 })
  assert.deepEqual(M.leerMetricas('5 min de lectura', hoy), {})
})

test('publicacion une la miniatura con sus cifras', () => {
  for (const [u, id] of [['https://www.instagram.com/usuario/reel/Cx1_-a/', 'Instagram:Cx1_-a'], ['https://www.tiktok.com/@a/video/123?x=1', 'TikTok:123'], ['https://x.com/a/status/99/photo/1', 'X:99'],
    ['https://www.youtube.com/watch?v=abc&t=1', 'YouTube:abc'], ['https://youtu.be/abc', 'YouTube:abc'], ['https://www.youtube.com/shorts/abc', 'YouTube:abc'], ['https://www.reddit.com/r/pics/comments/1abc/un_titulo/', 'Reddit:1abc'],
    ['https://www.pinterest.es/pin/123/', 'Pinterest:123'], ['https://www.threads.net/@a/post/Cx1', 'Threads:Cx1'], ['https://vimeo.com/76979871', 'Vimeo:76979871']]) assert.equal(M.publicacion(u)?.id, id, u)
  assert.equal(M.publicacion('https://example.com/'), null)
})

test('clasificar y destacar: sin dato, al final y en su orden', () => {
  const xs = [{ post: 'a', vistas: 10 }, { post: 'b' }, { post: 'c', vistas: 1000, fecha: 5 }, { post: 'd', vistas: 20, fecha: 9 }, { post: 'e', vistas: 30 }, { post: 'f' }]
  assert.deepEqual(M.clasificar(xs, 'vistas').map((i) => i.post), ['c', 'e', 'd', 'a', 'b', 'f'])
  assert.deepEqual(M.clasificar(xs, 'antiguos').map((i) => i.post).slice(0, 2), ['c', 'd'])
  assert.equal(M.clasificar(xs, 'pagina'), xs)
  assert.equal(M.destacar(xs).find((i) => i.post === 'c').destaca, 40, 'mil vistas sobre una mediana de 25')
  assert.equal(M.destacar(xs.slice(0, 3))[0].destaca, undefined, 'con menos de cuatro no hay mediana que valga')
})

test('enlaces: lee cualquier texto pegado, sin repetidos ni direcciones internas', () => {
  assert.deepEqual(M.enlaces('1. https://www.instagram.com/p/Def9pj5TWtA/, y (https://youtu.be/abc123).\nhttps://www.instagram.com/reels/Def9pj5TWtA/?igsh=1 https://x.net/a.mp4\thttps://x.net/a.mp4\nhola'),
    ['https://www.instagram.com/p/Def9pj5TWtA/', 'https://youtu.be/abc123', 'https://x.net/a.mp4'])
  assert.deepEqual(M.enlaces('http://192.168.0.1/ http://localhost:3000/a.mp4 javascript:alert(1)'), [])
  assert.deepEqual(M.enlaces(''), [])
})

test('esPerfil: la cuenta y sus pestañas, no una publicación ni las secciones de la web', () => {
  for (const u of ['https://www.instagram.com/nasa/', 'https://www.instagram.com/nasa/reels/', 'https://instagram.com/a.b_c', 'https://www.instagram.com/reels.fan/', 'https://www.tiktok.com/@nasa?lang=es', 'https://www.youtube.com/@Blender/shorts',
    'https://www.youtube.com/channel/UC123/videos', 'https://x.com/nasa/media', 'https://twitter.com/nasa', 'https://www.threads.com/@nasa', 'https://www.facebook.com/nasa/reels/', 'https://www.facebook.com/profile.php?id=1&sk=reels_tab', 'https://es.pinterest.com/nasa/tablero/', 'https://www.pinterest.es/nasa/']) assert.equal(M.esPerfil(u), true, u)
  for (const u of ['https://www.instagram.com/', 'https://www.instagram.com/reels/', 'https://www.instagram.com/reels/Cx1/', 'https://www.instagram.com/nasa/reel/Cx1/', 'https://www.instagram.com/p/Cx1/', 'https://www.instagram.com/explore/', 'https://www.tiktok.com/@nasa/video/1', 'https://www.tiktok.com/foryou',
    'https://www.youtube.com/watch?v=1', 'https://www.youtube.com/shorts/abc', 'https://x.com/home', 'https://x.com/nasa/status/1', 'https://www.facebook.com/watch/', 'https://www.facebook.com/nasa/videos/1/', 'https://es.pinterest.com/pin/1/', 'https://example.com/nasa/', 'https://noinstagram.com/nasa/', 'nada']) assert.equal(M.esPerfil(u), false, u)
})

test('huella: la misma publicación en otra visita, aunque su dirección haya cambiado', () => {
  const reel = { stream: true, tipo: 'video', url: 'https://www.instagram.com/reel/ABC/', pagina: 'https://www.instagram.com/reel/ABC/' }
  assert.equal(M.huella(reel), 'Instagram:ABC video')
  assert.equal(M.huella({ post: 'Instagram:ABC', tipo: 'video', nombre: 'x.mp4', url: 'https://cdn.x/v.mp4?oh=1' }), M.huella(reel))
  const foto = (parte, url) => M.huella({ post: 'Instagram:ABC', tipo: 'imagen', nombre: 'x.jpg', parte, url })
  assert.equal(foto(1, 'https://cdn.x/a?oh=1'), foto(1, 'https://cdn.x/a?oh=2'))
  assert.notEqual(foto(1, 'https://cdn.x/a'), foto(2, 'https://cdn.x/b'))
  assert.notEqual(M.huella({ post: 'X:1', tipo: 'imagen', url: 'https://pbs.x/a' }), M.huella({ post: 'X:1', tipo: 'imagen', url: 'https://pbs.x/b' }))
  assert.equal(M.huella({ tipo: 'imagen', url: 'data:image/png;base64,x' }), '')
})

test('ajusteIconos: sin guardar nada, solo en perfiles y todo encendido; un valor raro no los apaga', () => {
  const todo = { donde: 'perfiles', guardar: true, transcribir: true, descargar: true, documentos: true }
  assert.deepEqual(M.ajusteIconos(), todo)
  assert.deepEqual(M.ajusteIconos({ donde: 'x', guardar: 1 }), todo)
  assert.deepEqual(M.ajusteIconos({ donde: 'siempre', transcribir: false }), { ...todo, donde: 'siempre', transcribir: false })
})

test('feeds de vídeos, fecha dentro del número y duración', () => {
  for (const u of ['https://www.instagram.com/reels/', 'https://www.instagram.com/reels/DhOPwXaTTRH/', 'https://www.facebook.com/reel/1189975827302769', 'https://www.youtube.com/shorts/NhM-Y89s8yo', 'https://www.tiktok.com/', 'https://www.tiktok.com/foryou', 'https://www.tiktok.com/es/']) assert.equal(M.esFeed(u), true, u)
  for (const u of ['https://www.instagram.com/natgeo/reels/', 'https://www.instagram.com/reels/audio/123/', 'https://www.instagram.com/reel/DhOPwXaTTRH/', 'https://www.youtube.com/@NatGeo/shorts', 'https://www.tiktok.com/@natgeo', 'https://ejemplo.com/reels/', 'nada']) assert.equal(M.esFeed(u), false, u)
  assert.equal(new Date(M.fechaDeId('TikTok:7683891628230315295')).toISOString(), '2026-09-10T13:03:53.000Z')
  assert.equal(new Date(M.fechaDeId('Instagram:DhBHgIhRq5a')).getUTCFullYear(), 2026)
  assert.equal(new Date(M.fechaDeId('X:2001375923816149370')).getUTCFullYear(), 2025)
  for (const id of ['', 'YouTube:abc', 'TikTok:x', 'Instagram:', undefined]) assert.equal(M.fechaDeId(id), 0, String(id))
  assert.deepEqual(['44:18', '1:02:03', ' 0:07 ', '12', '10:30 AM', ''].map(M.segundos), [2658, 3723, 7, 0, 0, 0])
  assert.deepEqual([15.1, 15.6, 0, undefined].map((duracion) => M.dura({ duracion }, [0, 15])), [true, false, false, false])
  const orden = (o) => M.clasificar([{ duracion: 9 }, {}, { duracion: 60 }], o).map((i) => i.duracion)
  assert.deepEqual(orden('largos'), [60, 9, undefined]); assert.deepEqual(orden('cortos'), [9, 60, undefined])
})

test('nombres de página, secciones de un sitio y secuencias de fotogramas', () => {
  const n = M.nombrePagina
  assert.equal(n('https://www.instagram.com/ana/reels/', '(3) Ana (@ana) • Fotos: y vídeos'), 'instagram.com-ana-reels')
  assert.equal(n('https://www.instagram.com/ana/reels/', '(3) Ana (@ana) • Fotos: y vídeos', 'titulo'), 'Ana (@ana) • Fotos- y vídeos')
  assert.equal(n('https://a.com/caf%C3%A9/?q=1&b=../x', ''), 'a.com-café-q=1&b=..-x'); assert.equal(n('https://a.com/', '...', 'titulo'), 'a.com'); assert.equal(n('', ''), 'pagina')
  assert.ok(n(`https://a.com/${'x'.repeat(400)}`).length <= 100)

  const e = (url, zona) => ({ url, zona })
  assert.deepEqual(M.secciones('https://www.a.com/', [e('https://www.a.com/pie/', 3), e('https://www.a.com/oferta?x=1', 1), e('https://www.a.com/mac/#hero', 0), e('https://a.com/mac', 0), e('https://otra.com/', 0), e('https://www.a.com/folleto.pdf', 0),
    e('https://www.a.com/logout', 0), e('https://www.a.com/account/', 0), e('javascript:void(0)', 0), e('https://www.a.com/', 0)], 10), ['https://www.a.com/', 'https://www.a.com/mac/', 'https://www.a.com/oferta', 'https://www.a.com/pie/'])
  assert.equal(M.secciones('https://a.com/', [e('https://a.com/1', 0), e('https://a.com/2', 0)], 2).length, 2)
  assert.deepEqual(M.secciones('https://a.com/docs/', [e('https://a.com/blog', 0), e('https://a.com/docs/uno', 0)], 9), ['https://a.com/docs/', 'https://a.com/docs/uno'], 'solo lo que cuelga de la dirección dada')
  assert.deepEqual(M.secciones('https://a.com/', [e('https://a.com/co/', 0), e('https://a.com/us/shop/goto/mac', 0), e('https://a.com/mac/', 0), e('https://a.com/us/search', 0)], 9), ['https://a.com/', 'https://a.com/mac/', 'https://a.com/us/shop/goto/mac', 'https://a.com/co/'])

  const peligrosas = ['users/sign_out', 'users/log_out', 'logoff', 'log-off', 'cerrar-sesion', 'cerrar-sesi%C3%B3n', 'salir', 'session/destroy', 'doLogout', 'comprar', 'buy-now', 'remove-item', 'wp-login.php']
  assert.deepEqual(M.secciones('https://a.com/', peligrosas.map((r) => e(`https://a.com/${r}`, 0)), 99), ['https://a.com/'], 'nada que cierre la sesión ni toque la cesta')
  const buenas = ['blog', 'design', 'screens-gallery', 'shop/buy-mac', 'catalog/outdoor']
  assert.equal(M.secciones('https://a.com/', buenas.map((r) => e(`https://a.com/${r}`, 0)), 99).length, 6)
  assert.equal(n('https://a.com/', 'Extra\u00adordi\u200bnario\ufeff', 'titulo'), 'Extraordinario', 'Chrome rechaza los caracteres invisibles')
  assert.equal(n('https://a.com/', 'CON', 'titulo'), '_CON'); assert.equal(n('https://a.com/', 'Contacto', 'titulo'), 'Contacto'); assert.equal(M.nombreArchivo('https://a.com/nul.jpg', 'imagen', 1), '_nul.jpg')

  const cuadro = (k) => `https://a.com/anim/hero/large_${String(k).padStart(4, '0')}.jpg`
  const [s, ...resto] = M.secuencias([...Array(30).keys()].filter((k) => k % 2 === 0 || k === 29).map(cuadro).concat('https://a.com/foto-2024.jpg', 'https://a.com/foto-2025.jpg'))
  assert.equal(resto.length, 0); assert.equal(s.urls.length, 30, 'con los que la web no llegó a cargar'); assert.equal(s.urls[1], cuadro(1)); assert.equal(s.cargadas, 16); assert.equal(s.nombre, 'anim-hero-large')
  assert.deepEqual(M.secuencias([...Array(12).keys()].map((k) => `https://a.com/f${k + 1}.png`))[0].urls.slice(8, 11), ['https://a.com/f9.png', 'https://a.com/f10.png', 'https://a.com/f11.png'])
  assert.deepEqual(M.secuencias([...Array(12).keys()].map((k) => `https://a.com/p/${k * 977 + 100}.jpg`)), [], 'números sueltos no son una animación')
})
