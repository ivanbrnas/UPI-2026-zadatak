@echo off
title Upravljanje zadacima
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
start "Backend (ne zatvaraj)" /D "%~dp0backend" cmd /k npm run dev
start "Frontend (ne zatvaraj)" /D "%~dp0frontend" cmd /k npm run dev
echo Pokrecem... preglednik ce se otvoriti za nekoliko sekundi.
timeout /t 6 /nobreak >nul
start "" http://localhost:5173
