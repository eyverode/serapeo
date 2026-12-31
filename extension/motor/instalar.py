"""Instala el motor para el usuario actual y lo registra en sus navegadores. Se puede repetir.

--solo-registro: no descarga nada, solo vuelve a registrar."""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

# get-pip 26.3.1, fijado por su commit y su huella: se ejecuta, así que no puede cambiar solo.
GET_PIP = 'https://raw.githubusercontent.com/pypa/get-pip/9edf34e63c97ae4e17aa160eee12e31269daa4b4/public/get-pip.py'
GET_PIP_SHA256 = '5e94c07a6edd97b0253953e677990add4f01a9ae5a56ee3ff00fbfa17156985f'
NOMBRE = 'com.keepit'  # un nombre anterior de Serapeo, como la carpeta «copal»: cambiarlo dejaría sin motor a quien ya lo tiene
EXTENSIONES = (
    'bgmalnjilgmdmkkdhghdkcdmdpigclbb',  # sale de "key" en manifest.json: es la misma en cualquier equipo
    'liapkhpdilkdphjfdbbnbnlbhcndjicp',  # la edición de la Chrome Web Store
)
NAVEGADORES = (r'Google\Chrome', r'Microsoft\Edge', r'BraveSoftware\Brave-Browser', 'Chromium')
AQUI = Path(__file__).resolve().parent
WINDOWS, MAC = sys.platform == 'win32', sys.platform == 'darwin'


def carpetas():
    """Dónde vive el motor y dónde busca cada navegador sus programas, fuera de Windows."""
    casa = Path.home()
    if MAC:
        base = casa / 'Library/Application Support'
        return base / 'copal', [base / n for n in ('Google/Chrome', 'Chromium', 'Microsoft Edge', 'BraveSoftware/Brave-Browser', 'Vivaldi', 'com.operasoftware.Opera')]
    base = Path(os.environ.get('XDG_CONFIG_HOME') or casa / '.config')
    datos = Path(os.environ.get('XDG_DATA_HOME') or casa / '.local/share')
    return datos / 'copal', [base / n for n in ('google-chrome', 'google-chrome-beta', 'chromium', 'microsoft-edge', 'BraveSoftware/Brave-Browser', 'vivaldi', 'opera')]


def manifiesto(arranque):
    return json.dumps({
        'name': NOMBRE, 'description': 'Motor de Serapeo', 'path': str(arranque),
        'type': 'stdio', 'allowed_origins': [f'chrome-extension://{e}/' for e in EXTENSIONES],
    }, indent=2)


def registrar_windows():
    import winreg
    arranque = AQUI / 'arrancar.bat'
    # cmd lee los .bat en la página de códigos OEM: una ruta con tildes en UTF-8 no arrancaría.
    arranque.write_text(f'@echo off\n"{sys.executable}" "%~dp0motor.py"\n'.replace('%~dp0', '\0').replace('%', '%%').replace('\0', '%~dp0'), encoding='oem')
    archivo = AQUI / f'{NOMBRE}.json'
    archivo.write_text(manifiesto(arranque), encoding='utf-8')
    for navegador in NAVEGADORES:
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, rf'Software\{navegador}\NativeMessagingHosts\{NOMBRE}') as clave:
            winreg.SetValueEx(clave, '', 0, winreg.REG_SZ, str(archivo))


def registrar(raiz, navegadores):
    """Registra el motor en los navegadores que haya. Queda una copia: mover la carpeta del proyecto no lo deja sin arrancar."""
    copia, suyo = raiz / 'motor' / 'motor.py', AQUI / 'motor.py'
    copia.parent.mkdir(parents=True, exist_ok=True)
    if suyo != copia:
        shutil.copyfile(suyo, copia)
    comillas = lambda ruta: "'" + str(ruta).replace("'", "'\\''") + "'"
    arranque = raiz / 'arrancar.sh'
    arranque.write_text(
        f'#!/bin/sh\nmotor={comillas(suyo)}\n[ -f "$motor" ] || motor={comillas(copia)}\n'
        f'PATH={comillas(raiz / "venv/bin")}:"$PATH":/usr/local/bin:/opt/homebrew/bin\nexport PATH\n'
        f'exec {comillas(raiz / "venv/bin/python")} "$motor"\n', encoding='utf-8')
    arranque.chmod(0o755)
    presentes = [n for n in navegadores if n.is_dir()] or navegadores[:1]
    for navegador in presentes:
        destino = navegador / 'NativeMessagingHosts'
        destino.mkdir(parents=True, exist_ok=True)
        (destino / f'{NOMBRE}.json').write_text(manifiesto(arranque), encoding='utf-8')
    return [n.name for n in presentes]


def entorno(raiz):
    """Un Python propio dentro de la carpeta del motor: no toca los paquetes del sistema."""
    python = raiz / 'venv/bin/python'
    if not python.exists() or subprocess.run([python, '-m', 'pip', '--version'], capture_output=True).returncode:
        shutil.rmtree(raiz / 'venv', ignore_errors=True)
        if subprocess.run([sys.executable, '-m', 'venv', raiz / 'venv'], capture_output=True).returncode:
            # Debian y Ubuntu separan ensurepip en otro paquete: se crea sin pip y se trae de su web.
            shutil.rmtree(raiz / 'venv', ignore_errors=True)
            subprocess.run([sys.executable, '-m', 'venv', '--without-pip', raiz / 'venv'], check=True)
            with urllib.request.urlopen(GET_PIP) as r:
                datos = r.read()
            if hashlib.sha256(datos).hexdigest() != GET_PIP_SHA256:
                raise SystemExit('El instalador de pip no es el esperado: no se ejecuta.')
            subprocess.run([python, '-', '--quiet'], input=datos, check=True)
    return python


def pip(python, *paquetes, **opciones):
    usuario = ['--user'] if WINDOWS else []
    return subprocess.run([python, '-m', 'pip', 'install', *usuario, '--upgrade', '--quiet', '--disable-pip-version-check', *paquetes], **opciones)


def instalar_windows():
    print('1/3  Descargando el motor...')
    pip(sys.executable, 'yt-dlp[default]', check=True)
    from motor import ffmpeg
    winget = ['winget', 'install', '-e', '--accept-source-agreements', '--accept-package-agreements', '--id']
    if not ffmpeg():
        subprocess.run([*winget, 'Gyan.FFmpeg'])
    if not (shutil.which('node') or shutil.which('deno')):  # YouTube lo exige para dar todas las calidades
        subprocess.run([*winget, 'DenoLand.Deno'])
    if not ffmpeg():
        sys.exit('Falta ffmpeg: instalalo con  winget install Gyan.FFmpeg  y repite.')
    print('2/3  Registrando en tus navegadores...')
    registrar_windows()


def instalar(raiz, navegadores):
    print('1/3  Descargando el motor...', flush=True)
    raiz.mkdir(parents=True, exist_ok=True)
    python = entorno(raiz)
    faltan = [] if shutil.which('node') or shutil.which('deno') else ['deno']
    if not shutil.which('ffmpeg'):
        faltan.append('imageio-ffmpeg')
    pip(python, 'yt-dlp[default]', *faltan, check=True)
    if 'imageio-ffmpeg' in faltan:
        programa = subprocess.run([python, '-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], capture_output=True, text=True, check=True).stdout.strip()
        enlace = raiz / 'venv/bin/ffmpeg'
        enlace.unlink(missing_ok=True)
        enlace.symlink_to(programa)
    print('2/3  Registrando en:', ', '.join(registrar(raiz, navegadores)), flush=True)
    return python


if __name__ == '__main__':
    python = sys.executable
    if '--solo-registro' in sys.argv:
        registrar_windows() if WINDOWS else registrar(*carpetas())
    else:
        if WINDOWS:
            instalar_windows()
        else:
            python = instalar(*carpetas())
        print('Los videos ya funcionan: Serapeo sigue solo.', flush=True)
        print('3/3  Anadiendo la transcripcion (puedes dejarlo trabajando)...', flush=True)
        if pip(python, 'faster-whisper', stderr=subprocess.DEVNULL).returncode:
            print('La transcripcion no esta disponible en este equipo; todo lo demas, si.')
        print('Listo. Ya puedes cerrar esta ventana.')
