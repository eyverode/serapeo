@echo off
where python >nul 2>nul || winget install -e --id Python.Python.3.13 --accept-source-agreements --accept-package-agreements
set "PATH=%PATH%;%LOCALAPPDATA%\Programs\Python\Python313"
python "%~dp0instalar.py" || echo Algo fallo: copia el texto de arriba.
pause
