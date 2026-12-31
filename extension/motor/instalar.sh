#!/bin/sh
# Instala el motor de vídeo de Serapeo en Linux y macOS. Se puede repetir.
command -v python3 >/dev/null || { echo "Falta Python 3: instálalo y repite."; exit 1; }
exec python3 "$(dirname "$0")/instalar.py" "$@"
