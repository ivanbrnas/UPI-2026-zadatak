@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0skripte\zaustavi.ps1"
echo Aplikacija je zaustavljena.
timeout /t 2 /nobreak >nul
