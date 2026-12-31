// En el mundo de la página, solo en redes sociales: deja una copia de las respuestas que la propia web ya pidió.
// No hace ninguna petición. cosecha.js las lee para saber vistas, likes, fecha y el archivo original.
(() => {
  const VALE = /\/(graphql|api\/v1\/|api\/graphql|api\/(post|user|recommend|challenge|music|search)\/|i\/api\/|resource\/\w+Resource\/)/
  const avisar = (t) => { if (typeof t === 'string' && t.length > 2 && t.length < 12e6) document.dispatchEvent(new CustomEvent('serapeo-datos', { detail: t })) }
  const pedir = window.fetch
  window.fetch = function (...a) {
    const r = pedir.apply(this, a)
    r.then((x) => { if (VALE.test(x.url) && !/event-stream|octet/.test(x.headers.get('content-type') || '')) return x.clone().text().then(avisar) }).catch(() => {})
    return r
  }
  const abrir = XMLHttpRequest.prototype.open
  XMLHttpRequest.prototype.open = function (m, u, ...r) {
    if (VALE.test(String(u))) {
      this.addEventListener('load', () => {
        try { avisar(this.responseType === 'json' ? JSON.stringify(this.response) : /^(text)?$/.test(this.responseType) ? this.responseText : '') } catch {}
      })
    }
    return abrir.call(this, m, u, ...r)
  }
})()
