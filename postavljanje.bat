@echo off
title Upravljanje zadacima - postavljanje
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nije pronaden. Instaliraj ga s https://nodejs.org pa ponovno pokreni ovu datoteku.
  pause
  exit /b 1
)
node setup.js
pause
