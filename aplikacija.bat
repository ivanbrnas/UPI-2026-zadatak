@echo off
title Upravljanje zadacima - aplikacija
cd /d "%~dp0"
if not exist "backend\.env" (
  echo Prvo pokreni postavljanje.bat
  pause
  exit /b 1
)
if not exist "frontend\node_modules" (
  echo Prvo pokreni postavljanje.bat
  pause
  exit /b 1
)

echo Pripremam aplikaciju (traje desetak sekundi)...
call npm --prefix frontend run build >nul 2>"%TEMP%\uz-build.log"
if errorlevel 1 (
  echo Build nije uspio:
  type "%TEMP%\uz-build.log"
  pause
  exit /b 1
)

rem Zaustavi stare procese (ako je aplikacija vec pokrenuta) pa pokreni server u pozadini
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0skripte\zaustavi.ps1" >nul
wscript "%~dp0skripte\pokreni-server.vbs"
timeout /t 4 /nobreak >nul
start "" http://localhost:4000

echo.
echo ==============================================================
echo  Aplikacija radi u pozadini.
echo.
echo  LAPTOP:   http://localhost:4000
echo            (u Edgeu/Chromeu klikni ikonu "Instaliraj" u adresnoj traci)
echo.
echo  MOBITEL (ista Wi-Fi mreza), otvori u Chromeu:
node "%~dp0skripte\adrese.js"
echo.
echo  Zaustavljanje: zaustavi.bat
echo ==============================================================
echo.
pause
