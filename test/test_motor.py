"""python test/test_motor.py — sin internet: un servidor local con y sin descarga por partes."""
import io
import json
import os
import struct
import sys
import tempfile
import threading
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'extension/motor'))
import motor

DATOS = os.urandom(9 * motor.TROZO // 2) * 2  # 36 MB: varios trozos y el último incompleto
trozos = []


def lista(*segundos):
    return '#EXTM3U\n' + ''.join(f'#EXTINF:{s},\ntrozo.ts\n' for s in segundos) + '#EXT-X-ENDLIST\n'


# Un feed con dos vídeos cargados: el abierto dura 20 s, en dos calidades; el siguiente, 45.
LISTAS = {f'/{n}.m3u8': f'#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=1x{alto}\nmedia-{media}.m3u8\n'
          for n, alto, media in (('abierto-1080', 1080, 'a'), ('abierto-240', 240, 'a'), ('siguiente', 2160, 'b'))}
LISTAS |= {'/media-a.m3u8': lista(10, 9.5), '/media-b.m3u8': lista(30, 15),
           '/v.mpd': '<MPD mediaPresentationDuration="PT1M5.5S"><Representation height="720"/></MPD>'}


class Web(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/pista.json3'):
            cuerpo = json.dumps({'events': [
                {'tStartMs': 1200, 'dDurationMs': 1800, 'segs': [{'utf8': 'Hola'}]},
                {'tStartMs': 1450, 'dDurationMs': 1600, 'aAppend': 1, 'segs': [{'utf8': ' mundo'}]},
            ]}).encode()
            self.send_response(200)
            self.send_header('Content-Length', str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        if self.path == '/clip.mp4' or self.path.startswith('/disco/'):
            origen = motor.carpeta_descargas() / self.path.rpartition('/')[2] if 'disco' in self.path else Path(__file__).resolve().parents[1] / 'test' / 'clip.mp4'
            cuerpo = origen.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', 'video/mp4')
            self.send_header('Content-Length', str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        if self.path in LISTAS or self.path == '/adultos.html':
            cuerpo = LISTAS.get(self.path, '<meta name="rating" content="RTA-5042-1996-1400-1577-RTA"><title>x</title><video src="/a.mp4"></video>').encode()
            self.send_response(200)
            self.send_header('Content-Length', str(len(cuerpo)))
            self.end_headers()
            self.wfile.write(cuerpo)
            return
        if self.path.startswith('/falta'):
            return self.send_error(404)
        rango = self.headers.get('Range')
        ini, fin = 0, len(DATOS)
        if rango and 'entero' not in self.path:
            a, b = rango.removeprefix('bytes=').split('-')
            ini, fin = int(a), min(int(b) + 1 if b else len(DATOS), len(DATOS))
            trozos.append((ini, fin))
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {ini}-{fin - 1}/{len(DATOS)}')
        else:
            self.send_response(200)
        self.send_header('Content-Type', 'video/mp4')
        self.send_header('Content-Length', str(fin - ini))
        self.end_headers()
        try:
            self.wfile.write(DATOS[ini:fin])
        except OSError:
            pass

    do_HEAD = do_GET
    def log_message(self, *_): pass


def hablar(*mensajes):
    """Una conversación completa por la misma vía que usa el navegador."""
    entrada = b''.join(struct.pack('<I', len(c)) + c for c in (json.dumps(m).encode() for m in mensajes))
    salida = io.BytesIO()
    motor.servir(io.BytesIO(entrada), salida)
    salida.seek(0)
    finales = {}
    while cabecera := salida.read(4):
        m = json.loads(salida.read(struct.unpack('<I', cabecera)[0]))
        if m['estado'] != 'progreso':
            finales[m['id']] = m
    return finales


with tempfile.TemporaryDirectory() as tmp:
    motor.carpeta_descargas = lambda: Path(tmp)
    srv = ThreadingHTTPServer(('127.0.0.1', 0), Web)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    web = f'http://127.0.0.1:{srv.server_port}'
    base = {'sitio': '../../fuera', 'calidad': 'max', 'titulo': 'cien % (a/b)'}
    r = hablar({'id': 1, 'url': f'{web}/a.mp4', **base}, {'id': 2, 'url': f'{web}/entero.mp4', **base},
               {'id': 3, 'url': f'{web}/falta.mp4', **base}, {'id': 4, 'url': 'file:///c:/windows/win.ini', **base})
    for n in (1, 2):
        archivo = Path(r[n]['archivos'][0])
        assert archivo.read_bytes() == DATOS, 'el archivo unido es idéntico al original'
        assert Path(tmp) in archivo.parents, 'la página no puede escribir fuera de Descargas'
    assert r[1]['archivos'] != r[2]['archivos'], 'dos vídeos con el mismo título no se pisan'
    assert len([t for t in trozos if t[1] - t[0] > 1]) >= 9, 'bajó por trozos'
    assert '404' in r[3]['error'] and r[4]['error'] == 'enlace no válido', r
    r = hablar({'id': 1, 'url': f'{web}/a.mp4', **base, 'porAutor': True, 'autor': '../Ana: "x"'}, {'id': 2, 'url': f'{web}/entero.mp4', **base, 'porAutor': True, 'autor': ''},
               {'id': 3, 'url': f'{web}/a.mp4', **base, 'porAutor': False, 'autor': 'ana'})
    sitio = motor.carpeta_sitio(base['sitio'])
    assert [Path(r[n]['archivos'][0]).parent for n in (1, 2, 3)] == [sitio / '_Ana_ _x_', sitio, sitio], r
    assert [motor.autor_de(i) for i in ({'uploader': 'Ana López', 'uploader_id': '@ana'}, {'extractor_key': 'Instagram', 'uploader': 'Ana López', 'channel': 'ana', 'uploader_id': '99'},
            {'extractor_key': 'Twitter', 'uploader': 'Ana', 'uploader_id': 'ana'}, {'uploader': 'ana'}, {})] == ['ana', 'ana', 'ana', 'ana', '']
    av1 = {'formats': [{'vcodec': 'avc1.64'}, {'vcodec': 'av01.0'}]}
    assert [motor.codec(*x) for x in ((av1, '1080'), (av1, 'max'), ({}, '1080'))] == ['vcodec:av01', 'vcodec:h264', 'vcodec:h264']
    r = hablar({'id': 1, 'url': f'{web}/adultos.html', **base, 'sinAdultos': True}, {'id': 2, 'url': f'{web}/adultos.html', **base, 'sinAdultos': False})
    assert 'bloqueado en Ajustes' in r[1]['error'] and r[2]['estado'] == 'listo', r
    # YouTube: primero la lectura rápida; si falla o viene sin pistas sueltas, la completa.
    completa, sueltas = {'formats': [], 'de': 'completa'}, [{'vcodec': 'none', 'acodec': 'opus'}]
    for rapida, esperado in (({'formats': sueltas, 'de': 'rapida'}, 'rapida'), ({'formats': [{'vcodec': 'avc1', 'acodec': 'aac'}]}, 'completa'), (None, 'completa')):
        falso = SimpleNamespace(params={})
        falso.extract_info = lambda *_, **__: (rapida if rapida else 1 / 0) if 'extractor_args' in falso.params else completa
        assert motor.leer_pagina(falso, 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', True)['de'] == esperado and not falso.params
    # El vídeo abierto se baja antes de pedirlo: el mismo pedido lo recoge sin volver a bajar nada, otro lo tira.
    abierto = {**base, 'url': f'{web}/a.mp4', 'pagina': web, 'manifiestos': [], 'porAutor': True, 'autor': 'ana'}
    motor.Adelanto.cambiar(abierto)
    motor.Adelanto.actual.hilo.join(30)
    trozos.clear()
    r = hablar({'id': 1, **abierto})
    assert not trozos and Path(r[1]['archivos'][0]).read_bytes() == DATOS and Path(r[1]['archivos'][0]).parent == sitio / 'ana', r
    motor.Adelanto.cambiar(abierto)
    permisos = motor.Adelanto.actual.permisos
    r = hablar({'id': 1, **abierto})
    assert r[1]['estado'] == 'listo' and permisos._value == motor.PARTES, 'pedido a medias: pasa a usar todas las conexiones'
    for siguiente in ({**abierto, 'calidad': '720'}, None):
        motor.Adelanto.cambiar(abierto)
        r = hablar({'id': 1, **siguiente}) if siguiente else hablar({'adelantar': None})
        assert not siguiente or r[1]['estado'] == 'listo', r
    motor.Adelanto.cambiar({**abierto, 'url': f'{web}/falta.mp4'})
    assert '404' in hablar({'id': 1, **abierto, 'url': f'{web}/falta.mp4'})[1]['error'], 'si el adelanto falla, se intenta como siempre'
    limite, motor.LIMITE_ADELANTO = motor.LIMITE_ADELANTO, 1 << 20
    motor.Adelanto.cambiar(abierto)
    motor.Adelanto.actual.hilo.join(30)
    assert isinstance(motor.Adelanto.actual.futuro.exception(), motor.DownloadCancelled), 'sin pedirlo, no pasa del límite'
    motor.LIMITE_ADELANTO = limite
    assert hablar({'id': 1, **abierto})[1]['estado'] == 'listo'
    motor.time.sleep(1)
    assert not list(Path(tmp).rglob('.adelanto-*')), 'sin restos'
    assert not motor.EN_CURSO, 'el reparto de conexiones se libera al terminar'
    for nombre in ('b.mp4', 'entero-b.mp4'):
        corte = threading.Event()
        try:
            motor.bajar({'url': f'{web}/{nombre}', **base}, lambda _: corte.set(), corte)
            raise AssertionError('debía cancelarse')
        except motor.DownloadCancelled:
            pass
    assert not [p for p in Path(tmp).rglob('.parcial-*')], 'sin restos'
    with motor.yt_dlp.YoutubeDL({'logger': motor.Mudo()}) as ydl:
        listas = [f'{web}/{n}' for n in ('abierto-1080.m3u8', 'abierto-240.m3u8', 'v.mpd', 'media-a.m3u8', 'siguiente.m3u8')]
        elegir = lambda segundos, urls=listas: (motor.maestro(ydl, urls, {}, segundos) or '').removeprefix(f'{web}/')
        assert elegir(20) == 'abierto-1080.m3u8', 'la lista del vídeo abierto, en su mayor calidad'
        assert elegir(65) == 'v.mpd'
        assert elegir(None) == elegir(300) == 'siguiente.m3u8', 'sin duración que cuadre, la última completa'
        assert elegir(None, listas[3:4]) == 'media-a.m3u8' and elegir(20, []) == ''
    if motor.ffmpeg():
        sonoro = Path(tmp) / 'sonoro.mp4'
        crear = [motor.ffmpeg(), '-v', 'error', '-f', 'lavfi', '-i', 'color=s=64x64:d=1']
        motor.subprocess.run([*crear, '-f', 'lavfi', '-i', 'sine=d=1', '-shortest', '-c:a', 'aac', str(sonoro)], check=True)
        motor.subprocess.run([*crear, str(Path(tmp) / 'mudo.mp4')], check=True)
        pedir = lambda n, **x: {'id': n, 'modo': 'audio', **base, **x}
        r = hablar(pedir(1, url=f'{web}/disco/sonoro.mp4', original=True), pedir(2, url=f'{web}/disco/sonoro.mp4'), pedir(3, url=f'{web}/disco/mudo.mp4', original=True))
        assert [Path(r[n]['archivos'][0]).suffix for n in (1, 2)] == ['.m4a', '.mp3'], r
        assert 'sonido' in r[3]['error'], r[3]
        vista = hablar({'id': 1, 'modo': 'vista-directa', 'url': f'{web}/disco/sonoro.mp4'}, {'id': 2, 'modo': 'vista-directa', 'url': 'file:///etc/hosts'},
                       {'id': 3, 'modo': 'vista-directa', 'url': f'{web}/pagina', 'manifiestos': [f'{web}/siguiente.m3u8', f'{web}/abierto-1080.m3u8', f'{web}/abierto-240.m3u8'], 'duracion': 20})
        assert vista[1]['preview'] == f'{web}/disco/sonoro.mp4' and 'preview' not in vista[2] and vista[3]['preview'] == f'{web}/abierto-1080.m3u8', vista
        trozos_mp4 = Path(tmp) / 'trozos.mp4'
        motor.subprocess.run([motor.ffmpeg(), '-v', 'error', '-i', str(sonoro), '-c', 'copy', '-movflags', 'frag_keyframe+empty_moov', str(trozos_mp4)], check=True)
        r = hablar({'id': 1, 'url': f'{web}/disco/trozos.mp4', **base})
        assert motor.fragmentado(trozos_mp4) and not motor.fragmentado(r[1]['archivos'][0]), 'en trozos, VLC salta con la imagen rota'
        assert len(motor.subprocess.run([motor.ffmpeg(), '-v', 'error', '-i', r[1]['archivos'][0], '-map', '0', '-f', 'framemd5', '-'], capture_output=True).stdout.splitlines()) > 60, 'con toda su imagen y su sonido'
    assert motor.conocido('https://www.youtube.com/watch?v=aqz-KE-bpKQ') and not motor.conocido('https://example.com/')
    assert hablar({'id': 0, 'capacidad': True})[0]['version'] == 5
    pagina = r'''<a href="/shorts/OtroVideo99">x</a><a href="/feed/BaW_jenozKc">y</a><a href="https://youtu.be/BaW_jenozKc">z</a>{"u":"https:\/\/www.youtube.com\/watch?v=BaW_jenozKc&amp;t=1"}'''
    lector, motor.leer_lista = motor.leer_lista, lambda *_: pagina
    try:
        ydl = SimpleNamespace(extract_info=lambda e, **_: {'_type': 'playlist'} if 'youtu.be' in e else {'id': e})
        assert motor.video_abierto(ydl, 'https://ejemplo.com/feed/BaW_jenozKc') == {'id': 'https://www.youtube.com/watch?v=BaW_jenozKc&t=1'}, 'el que lleva la clave de la dirección, y no una lista'
        assert motor.video_abierto(ydl, 'https://ejemplo.com/feed/OtraClave12') is None
    finally:
        motor.leer_lista = lector
    carpeta = motor.carpeta_biblioteca('Notas de prueba')
    assert carpeta == Path(tmp) / 'Serapeo' / 'Biblioteca' / 'Notas de prueba'
    assert motor.carpeta_biblioteca('../../fuera').parent == carpeta.parent
    assert motor.youtube_url('https://youtu.be/arj7oStGLkU?t=80') == 'https://www.youtube.com/watch?v=arj7oStGLkU'
    motor.pistas_youtube = lambda _: ('Entrevista', {
        'es': {'codigo': 'es', 'nombre': 'Español', 'tipo': 'creador', 'idioma': 'es', 'url': f'{web}/pista.json3'},
    })
    peticion = {'url': 'https://www.youtube.com/watch?v=arj7oStGLkU', 'carpeta': 'General'}
    r = hablar({'id': 1, 'modo': 'listar-subtitulos', **peticion},
               {'id': 2, 'modo': 'subtitulos', 'idioma': 'es', 'formato': 'srt', **peticion},
               {'id': 3, 'modo': 'subtitulos', 'idioma': 'es', 'formato': 'txt', **peticion})
    assert r[1]['pistas'] == [{'codigo': 'es', 'nombre': 'Español', 'tipo': 'creador', 'idioma': 'es'}], r
    srt, = map(Path, r[2]['archivos'])
    txt, = map(Path, r[3]['archivos'])
    assert srt.name == 'Entrevista [es].srt'
    assert srt.read_text(encoding='utf-8') == '1\n00:00:01,200 --> 00:00:03,050\nHola mundo\n'
    assert txt.read_text(encoding='utf-8') == 'Hola mundo\n'
    assert r[2]['extractos'] == ['1\n00:00:01,200 --> 00:00:03,050\nHola mundo']
    if motor.ffmpeg():
        vista = hablar({'id': 1, 'modo': 'vista-video', 'url': f'{web}/clip.mp4'})[1]
        assert vista['estado'] == 'listo', vista
        assert vista['preview'].startswith('data:video/mp4;base64,')
        # Transcribir: el texto entero en el TXT y, aparte, lo que se dice en los tres primeros segundos.
        voz = Path(tmp) / 'voz.wav'
        with wave.open(str(voz), 'wb') as w:
            w.setparams((1, 2, 16000, 0, 'NONE', ''))
            w.writeframes(bytes(2 * 16000 * 10))
        palabras = [SimpleNamespace(word=p, start=s) for p, s in ((' Nadie', .2), (' lo', 1), (' cuenta.', 2.4), (' Hoy', 3.1))]
        largos = []

        class Modelo:
            def transcribe(self, onda, word_timestamps=False, **_):
                largos.append(len(onda))
                return [SimpleNamespace(text=' Nadie lo cuenta. Hoy sí.', words=palabras if word_timestamps else None)], SimpleNamespace(language='es')

        motor.modelo_voz = lambda _: Modelo()
        texto, gancho = motor.transcribir(str(voz), threading.Event())
        assert (texto.read_text(encoding='utf-8'), gancho) == ('Nadie lo cuenta. Hoy sí.\n', 'Nadie lo cuenta.'), gancho
        assert largos == [160000, 128000], 'el gancho solo relee el principio'
    srv.shutdown()
print('Motor OK')
