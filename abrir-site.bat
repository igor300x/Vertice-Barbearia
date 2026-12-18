@echo off
title Vértice Barbearia - Servidor Local
cd /d "%~dp0"

echo ============================================
echo   Vértice Barbearia - Servidor Local
echo ============================================
echo.
echo Abrindo o site em http://localhost:5173/
echo Para parar o servidor, feche esta janela ou aperte Ctrl+C.
echo.

rem Abre o navegador depois de 5 segundos (tempo do Vite iniciar)
start "" cmd /c "timeout /t 5 /nobreak >nul && explorer http://localhost:5173/"

call npm.cmd run dev

echo.
echo Servidor encerrado. Aperte qualquer tecla para fechar.
pause >nul
