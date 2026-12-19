@echo off
cd /d "%~dp0"
start "" /min python -m http.server 8769 --bind 127.0.0.1
timeout /t 1 /nobreak >nul
start "" http://127.0.0.1:8769/
