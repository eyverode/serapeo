// Lee las respuestas JSON de las redes: de cada publicación, sus cifras, su fecha y sus archivos en el mayor tamaño.
// No depende de la ruta de cada API: busca objetos con forma de publicación, estén donde estén.
var CIFRAS = globalThis.CIFRAS || (() => {
  const M = typeof MEDIOS === 'undefined' ? require('./medios.js') : MEDIOS
  const n = (x) => { const v = Number(typeof x === 'object' ? NaN : x); return Number.isFinite(v) && v > 0 ? v : 0 }
  const lista = (x) => (Array.isArray(x) ? x : [])
  const mayor = (xs, de) => lista(xs).filter((x) => /^https:/.test(x?.url)).sort((a, b) => n(de(b)) - n(de(a)))[0]
  const limpia = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => (Array.isArray(v) ? v.length : v)))
  // Instagram y TikTok dan segundos; X y Pinterest, un texto.
  const cuenta = (...xs) => xs.find((x) => typeof x === 'string' && x) || ''
  const fecha = (x) => { const v = typeof x === 'string' && !/^\d+$/.test(x) ? Date.parse(x) : n(x) * (n(x) < 1e11 ? 1000 : 1); return v > 9e11 ? v : 0 }

  // Instagram no siempre da la duración suelta, pero va en el manifiesto del vídeo: mediaPresentationDuration="PT1M31.5S".
  const dash = (x) => { const m = /mediaPresentationDuration="PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?"/.exec(x || ''); return m ? n(m[1]) * 3600 + n(m[2]) * 60 + n(m[3]) : 0 }

  const FORMAS = [
    // Instagram y Threads
    (o, host) => {
      const codigo = o.code || o.shortcode
      if (typeof codigo !== 'string' || !/^[\w-]{5,60}$/.test(codigo) || !('like_count' in o || 'taken_at' in o || 'taken_at_timestamp' in o)) return
      const medio = (m) => {
        const v = mayor(m?.video_versions, (x) => x.width) || (m?.video_url && { url: m.video_url })
        const i = mayor(m?.image_versions2?.candidates, (x) => x.width) || mayor(m?.display_resources?.map((x) => ({ ...x, url: x.src })), (x) => x.config_width)
        // Un vídeo del que la red solo mandó la portada no es una foto: se deja al enlace de la publicación.
        const x = v || (m?.media_type === 2 || m?.is_video ? null : i)
        return x && { tipo: v ? 'video' : 'imagen', url: x.url, ancho: n(x.width) || n(m.original_width), alto: n(x.height) || n(m.original_height), poster: v ? i?.url || '' : '', ...(v && { duracion: n(m.video_duration) || dash(m.video_dash_manifest) }) }
      }
      return {
        id: `${/threads\./.test(host) ? 'Threads' : 'Instagram'}:${codigo}`,
        vistas: n(o.play_count) || n(o.ig_play_count) || n(o.view_count) || n(o.video_view_count) || n(o.video_play_count),
        likes: n(o.like_count) || n(o.edge_media_preview_like?.count) || n(o.edge_liked_by?.count),
        comentarios: n(o.comment_count) || n(o.edge_media_to_comment?.count) || n(o.text_post_app_info?.direct_reply_count),
        compartidos: n(o.reshare_count) || n(o.media_repost_count) || n(o.text_post_app_info?.repost_count), guardados: n(o.save_count),
        fecha: fecha(o.taken_at || o.taken_at_timestamp), autor: cuenta(o.user?.username, o.owner?.username),
        video: o.media_type === 2 || o.is_video === true || o.product_type === 'clips', duracion: n(o.video_duration) || dash(o.video_dash_manifest), portada: cuenta(o.display_uri),
        medios: (lista(o.carousel_media).length ? o.carousel_media : [o]).map(medio).filter(Boolean),
      }
    },
    // TikTok: el archivo exige su propia sesión, así que el vídeo lo baja el motor.
    (o) => {
      const s = o.statsV2 || o.stats
      if (!s || !('playCount' in s) || !/^\d{8,}$/.test(o.id)) return
      return { id: `TikTok:${o.id}`, vistas: n(s.playCount), likes: n(s.diggCount), comentarios: n(s.commentCount), compartidos: n(s.shareCount), guardados: n(s.collectCount), fecha: fecha(o.createTime), autor: cuenta(o.author?.uniqueId, o.author), duracion: n(o.video?.duration), video: n(o.video?.duration) > 0, portada: cuenta(o.video?.cover) }
    },
    // X
    (o) => {
      const l = o.legacy
      if (!l || !('favorite_count' in l) || !/^\d+$/.test(o.rest_id)) return
      const medios = lista(l.extended_entities?.media).map((m) => {
        const v = mayor(m.video_info?.variants, (x) => x.bitrate ?? -1), foto = String(m.media_url_https || '')
        const t = { ancho: n(m.original_info?.width), alto: n(m.original_info?.height) }
        return v && /\.mp4/.test(v.url) ? { tipo: m.type === 'animated_gif' ? 'gif' : 'video', url: v.url, poster: foto, duracion: n(m.video_info.duration_millis) / 1000, ...t } : { tipo: 'imagen', url: foto && `${foto}?name=orig`, ...t }
      }).filter((m) => /^https:/.test(m.url))
      return { id: `X:${o.rest_id}`, vistas: n(o.views?.count), likes: n(l.favorite_count), comentarios: n(l.reply_count), compartidos: n(l.retweet_count) + n(l.quote_count), guardados: n(l.bookmark_count), autor: cuenta(o.core?.user_results?.result?.core?.screen_name, o.core?.user_results?.result?.legacy?.screen_name), fecha: fecha(l.created_at), medios }
    },
    // Pinterest
    (o) => {
      if (!/^\d{6,}$/.test(o.id) || !o.images?.orig?.url) return
      const v = Object.values(o.videos?.video_list || {}).filter((x) => /\.mp4$/.test(x?.url)).sort((a, b) => n(b.width) - n(a.width))[0]
      const i = o.images.orig
      const s = o.aggregated_pin_data?.aggregated_stats
      return {
        id: `Pinterest:${o.id}`, likes: Object.values(o.reaction_counts || {}).reduce((t, x) => t + n(x), 0), comentarios: n(o.comment_count) || n(o.aggregated_pin_data?.comment_count),
        guardados: n(s?.saves) || n(o.repin_count), fecha: fecha(o.created_at), autor: cuenta(o.pinner?.username),
        medios: [{ tipo: v ? 'video' : /\.gif$/.test(i.url) ? 'gif' : 'imagen', url: v?.url || i.url, ancho: n((v || i).width), alto: n((v || i).height), poster: v ? i.url : '', ...(v && { duracion: n(v.duration) / 1000 }) }],
      }
    },
    // Facebook, reels: las vistas vienen abreviadas («20 mil») y la fecha, en la publicación que envuelve al vídeo.
    (o, host) => {
      const s = o.short_form_video_context
      if (!/facebook\./.test(host) || !/^\d{8,}$/.test(s?.video?.id)) return
      return { id: `Facebook:${s.video.id}`, vistas: M.numero(s.play_count_reduced), fecha: fecha(o.creation_time), video: true, portada: cuenta(s.video.first_frame_thumbnail) }
    },
    // Facebook: los demás vídeos llevan la fecha, las vistas o la duración en el mismo objeto.
    (o, host) => {
      if (!/facebook\./.test(host) || !/^\d{8,}$/.test(o.id) || !('play_count' in o || 'video_view_count' in o || o.creation_time || o.playable_duration_in_ms || o.length_in_second)) return
      return { id: `Facebook:${o.id}`, vistas: n(o.play_count) || n(o.video_view_count), likes: n(o.feedback?.reaction_count?.count) || n(o.feedback?.likers?.count), comentarios: n(o.feedback?.total_comment_count), fecha: fecha(o.creation_time || o.publish_time), duracion: n(o.length_in_second) || n(o.playable_duration_in_ms) / 1000 }
    },
  ]
  const PISTA = /"(like_count|play_count|taken_at|taken_at_timestamp|playCount|favorite_count|reaction_counts|repin_count|creation_time|video_view_count|playable_duration_in_ms)"/

  /** Texto de una respuesta → publicaciones. Facebook manda varios JSON, uno por línea. */
  function extraer(texto, host = '') {
    if (typeof texto !== 'string' || !PISTA.test(texto)) return []
    texto = texto.replace(/^for \(;;\);/, '')
    let raices
    try { raices = [JSON.parse(texto)] } catch { raices = texto.split('\n').map((l) => { try { return JSON.parse(l) } catch { return null } }) }
    const salida = [], pila = raices.filter(Boolean)
    // shortcut: tope de 400 000 nodos por respuesta; subir si alguna red manda más de una vez.
    for (let k = 0; pila.length && k < 4e5; k++) {
      const o = pila.pop()
      if (!o || typeof o !== 'object') continue
      if (!Array.isArray(o)) {
        for (const forma of FORMAS) {
          let r
          try { r = forma(o, host) } catch {}
          if (r) { salida.push(limpia(r)); break }
        }
      }
      for (const v of Object.values(o)) if (v && typeof v === 'object') pila.push(v)
    }
    return salida
  }
  return { extraer }
})()
if (typeof module !== 'undefined') module.exports = CIFRAS
