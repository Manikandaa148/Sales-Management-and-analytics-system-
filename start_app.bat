@echo off
cd /d "%~dp0"
echo Starting Baking Analytics Dashboard...
echo Open your browser to the URL shown below (usually http://localhost:5173)
npm run dev -- --host
pause
