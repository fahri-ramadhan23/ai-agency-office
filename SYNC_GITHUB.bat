@echo off
cd /d "%~dp0"
call npm run sync-db
call npm run build
call npx --yes gh-pages -d dist
echo.
echo Sinkron GitHub Pages selesai.
pause
