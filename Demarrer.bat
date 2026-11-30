@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js n'est pas installe sur cet ordinateur.
  echo Installez la version LTS depuis https://nodejs.org puis relancez ce fichier.
  pause
  exit /b 1
)
rem Mode local : pas de mot de passe, uniquement depuis cet ordinateur.
set LOCAL_ADMIN=1
echo.
echo Le portfolio demarre. Il s ouvre dans votre navigateur.
echo Pour modifier vos contenus : ajoutez /admin.html a l adresse.
echo Pour arreter le portfolio, fermez cette fenetre.
echo.
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:3000"
node --disable-warning=ExperimentalWarning server.js
pause
