@echo off
cd /d "%~dp0"
title SomBR - Instalador e Gerador de Executavel
echo ====================================================
echo   SomBR - Engenharia Acustica e Plano de Corte
echo ====================================================
echo.
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERRO] Node.js nao encontrado!
  echo Baixe e instale em: https://nodejs.org/
  pause
  exit /b 1
)
echo [1/2] Instalando dependencias do Electron...
call npm install --no-audit --no-fund
if %errorlevel% neq 0 (
  echo [ERRO] Falha ao instalar dependencias.
  pause
  exit /b 1
)
echo.
echo [2/2] Gerando SomBR.exe com icone na Area de Trabalho...
call npm run build:portable
if exist "dist\SomBR 1.0.0.exe" (
  copy /Y "dist\SomBR 1.0.0.exe" "%USERPROFILE%\Desktop\SomBR.exe"
  echo.
  echo ====================================================
  echo   PRONTO! SomBR.exe salvo na Area de Trabalho!
  echo ====================================================
) else (
  echo Executavel gerado na pasta dist\
)
pause
