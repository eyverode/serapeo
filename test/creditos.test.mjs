import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// La lista de créditos es HTML fijo para que se lea sin JavaScript: no puede quedarse atrás del muro.
test('cada imagen del muro tiene su crédito en la ventana de la web', () => {
  const web = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8')
  const D = JSON.parse(web.match(/const D = (\[[\s\S]*?\}\])/)[1])
  const lista = web.match(/<ul class="obras">([\s\S]*?)<\/ul>/)[1].replaceAll('&amp;', '&')
  for (const d of D) assert.ok(lista.includes(`muro/${d.id}.webp`) && lista.includes(`<b>${d.t}</b> ${d.a}</span>`), d.id)
  assert.equal(lista.match(/<li>/g).length, D.length)
})

test('la web no enlaza con # y cada ruta limpia tiene su página', () => {
  const web = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8').replace(/<noscript>[\s\S]*?<\/noscript>/g, '')
  assert.doesNotMatch(web, /<a [^>]*href="#/)
  for (const [, r] of web.match(/const RUTAS = \[(.*?)\]/)[1].matchAll(/'(\w+)'/g)) {
    assert.ok(web.includes(`id="${r}"`) && web.includes(`href="${r}"`), r)
    assert.ok(readFileSync(new URL(`../docs/${r}.html`, import.meta.url), 'utf8').includes(`serapeoRuta = '${r}'`), r)
  }
})
