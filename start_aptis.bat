@echo off
cd /d "%~dp0"
chcp 65001 >nul
echo ======================================================
echo   Aptis ESOL 5-Skills Master Studio (v5.1) - Localhost
echo ======================================================
where python >nul 2>nul
if not errorlevel 1 (
  set "PY_CMD=python"
) else (
  where py >nul 2>nul
  if not errorlevel 1 (
    set "PY_CMD=py"
  ) else (
    echo [LOI] Khong tim thay Python ^(python hoac py^) tren may!
    pause
    exit /b 1
  )
)
echo Dang khoi dong may chu cuc bo tai http://127.0.0.1:8765 ...
start /b cmd /c "timeout /t 1 /nobreak >nul & start "" "http://127.0.0.1:8765/""
%PY_CMD% -m http.server 8765 --bind 127.0.0.1
pause
