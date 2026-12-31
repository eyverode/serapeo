const $ = (s) => document.querySelector(s)
const sistema = INSTALADOR.sistema(navigator.userAgentData?.platform || navigator.platform)
let descarga = null

const enBase64 = async (nombre) => {
  const bytes = new Uint8Array(await (await fetch(chrome.runtime.getURL(`motor/${nombre}`))).arrayBuffer())
  let t = ''
  for (let i = 0; i < bytes.length; i += 8192) t += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(t)
}

/** Deja el instalador en Descargas y enseña el único paso que Chrome no permite dar por el usuario: ejecutarlo. */
async function preparar() {
  $('#paso1').textContent = 'Preparando el instalador…'
  $('#paso1-txt').textContent = ''
  const { nombre, texto } = INSTALADOR.crear(sistema, { 'motor.py': await enBase64('motor.py'), 'instalar.py': await enBase64('instalar.py') })
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/octet-stream' }))
  descarga = await chrome.downloads.download({ url, filename: nombre, conflictAction: 'overwrite' })
  mirar()
}

async function mirar() {
  const [d] = await chrome.downloads.search({ id: descarga })
  if (d?.state === 'in_progress') {
    if (d.danger !== 'safe' && d.danger !== 'accepted') $('#paso1-txt').textContent = 'Chrome pregunta antes de guardar programas: pulsa «Conservar» en Descargas.'
    return setTimeout(mirar, 500)
  }
  if (d?.state !== 'complete') {
    $('#paso1').textContent = 'No se guardó el instalador'
    $('#paso1-txt').textContent = 'Pulsa «Descargar otra vez».'
    return
  }
  $('#paso1').textContent = 'Instalador descargado'
  $('#paso1-txt').textContent = ''
  $('#pasos li').classList.add('hecho-paso')
  $('#paso2').hidden = false
  if (sistema === 'windows') {
    $('#paso2-tit').textContent = `Abre ${d.filename.split('\\').pop()}`
    $('#mostrar').hidden = false
    $('#paso2-txt').textContent = 'Haz doble clic. Si Windows avisa, elige «Más información» y «Ejecutar de todas formas».'
  } else {
    $('#paso2-tit').textContent = 'Pega esto en la terminal'
    $('#orden').textContent = INSTALADOR.orden(d.filename)
    $('#caja-orden').hidden = false
    $('#paso2-txt').textContent = 'Tarda cerca de un minuto y no pide contraseña.'
  }
}

async function esperar() {
  if (await MOTOR.probar()) {
    document.body.classList.add('listo')
    $('#titulo').textContent = 'Vídeos activados'
    $('#detalle').textContent = 'El motor responde. Si habías pedido un vídeo, ya se está descargando. Puedes cerrar esta pestaña.'
    return true
  }
  setTimeout(esperar, 2000)
  return false
}

$('#copiar').onclick = async () => { await navigator.clipboard.writeText($('#orden').textContent); $('#copiar').textContent = 'Copiado' }
$('#mostrar').onclick = () => chrome.downloads.show(descarga)
$('#otra').onclick = preparar
esperar().then((ya) => { if (!ya) preparar() })
