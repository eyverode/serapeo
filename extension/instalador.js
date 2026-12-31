/** Un solo archivo que lleva el motor dentro e instala lo demás: así no depende de dónde esté la carpeta de la extensión. */
const INSTALADOR = {
  sistema: (plataforma) => (/win/i.test(plataforma) ? 'windows' : /mac/i.test(plataforma) ? 'mac' : 'linux'),
  /** archivos: { 'motor.py': base64, 'instalar.py': base64 } */
  crear(sistema, archivos) {
    const partes = Object.entries(archivos)
    if (sistema === 'windows') {
      return { nombre: 'serapeo-motor.bat', texto: [
        '@echo off', 'title Motor de Serapeo', 'setlocal', 'set "YO=%~f0"', 'set "D=%LOCALAPPDATA%\\Copal\\motor"', 'if not exist "%D%" mkdir "%D%"',
        // El motor va al final de este mismo archivo, una linea por parte.
        `powershell -NoProfile -Command "Get-Content -LiteralPath $env:YO | Where-Object { $_ -match '^::(\\S+\\.py) (\\S+)$' } | ForEach-Object { [IO.File]::WriteAllBytes((Join-Path $env:D $matches[1]), [Convert]::FromBase64String($matches[2])) }"`,
        // El «python» que trae Windows solo abre la tienda: se comprueba que de verdad funcione.
        'python -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>nul && goto listo',
        'echo Instalando Python...', 'winget install -e --id Python.Python.3.13 --scope user --accept-source-agreements --accept-package-agreements',
        'set "PATH=%LOCALAPPDATA%\\Programs\\Python\\Python313;%PATH%"', ':listo',
        'python "%D%\\instalar.py" || echo Algo fallo: copia el texto de arriba.', 'pause', 'exit /b', ...partes.map(([n, b]) => `::${n} ${b}`), ''].join('\r\n') }
    }
    return { nombre: 'serapeo-motor.sh', texto: ['#!/bin/sh', 'set -e',
      'command -v python3 >/dev/null || { echo "Falta Python 3: instálalo y repite."; exit 1; }',
      sistema === 'mac' ? 'D="$HOME/Library/Application Support/copal/motor"' : 'D="${XDG_DATA_HOME:-$HOME/.local/share}/copal/motor"',
      'mkdir -p "$D"', ...partes.map(([n, b]) => `base64 -d > "$D/${n}" <<'FIN'\n${b.replace(/.{76}/g, '$&\n')}\nFIN`), 'exec python3 "$D/instalar.py"', ''].join('\n') }
  },
  /** La orden que lo ejecuta, con la ruta protegida. */
  orden: (ruta) => `sh '${ruta.replaceAll("'", "'\\''")}'`,
}
if (typeof module !== 'undefined') module.exports = INSTALADOR
