import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import I from '../extension/instalador.js'

const b64 = (t) => Buffer.from(t).toString('base64')

test('el instalador de Linux saca el motor idéntico y lo ejecuta', { skip: process.platform === 'win32' }, () => {
  const casa = mkdtempSync(join(tmpdir(), "serapeo l'ana "))
  try {
    const motor = readFileSync(new URL('../extension/motor/motor.py', import.meta.url), 'utf8')
    const { nombre, texto } = I.crear('linux', { 'motor.py': b64(motor), 'instalar.py': b64('print("instalado")') })
    const ruta = join(casa, nombre)
    writeFileSync(ruta, texto)
    const sale = execFileSync('sh', ['-c', I.orden(ruta)], { env: { PATH: process.env.PATH, HOME: casa }, encoding: 'utf8' })
    assert.equal(sale.trim(), 'instalado')
    assert.equal(readFileSync(join(casa, '.local/share/copal/motor/motor.py'), 'utf8'), motor)
  } finally { rmSync(casa, { recursive: true }) }
})

test('el registro llega a cada navegador presente y sobrevive a mover la carpeta', { skip: process.platform !== 'linux' }, () => {
  const casa = mkdtempSync(join(tmpdir(), 'serapeo-registro-'))
  try {
    for (const n of ['google-chrome', 'BraveSoftware/Brave-Browser']) mkdirSync(join(casa, '.config', n), { recursive: true })
    execFileSync('python3', [new URL('../extension/motor/instalar.py', import.meta.url).pathname, '--solo-registro'], { env: { PATH: process.env.PATH, HOME: casa } })
    for (const n of ['google-chrome', 'BraveSoftware/Brave-Browser']) {
      const m = JSON.parse(readFileSync(join(casa, '.config', n, 'NativeMessagingHosts/com.keepit.json'), 'utf8'))
      assert.equal(m.name, 'com.keepit'); assert.equal(m.allowed_origins.length, 2); assert.ok(existsSync(m.path))
    }
    assert.ok(!existsSync(join(casa, '.config/chromium')), 'no inventa carpetas de navegadores que no están')
    assert.ok(existsSync(join(casa, '.local/share/copal/motor/motor.py')), 'queda una copia del motor')
  } finally { rmSync(casa, { recursive: true }) }
})

test('el instalador de Windows lleva cada parte en su línea, después de salir', () => {
  const { texto } = I.crear('windows', { 'motor.py': b64('a'), 'instalar.py': b64('b') }), lineas = texto.split('\r\n')
  assert.ok(lineas.indexOf('exit /b') < lineas.indexOf(`::motor.py ${b64('a')}`))
  assert.ok(lineas.includes(`::instalar.py ${b64('b')}`))
})
