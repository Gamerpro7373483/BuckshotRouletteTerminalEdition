@echo off
REM Script di installazione per BUCKSHOT ROULETTE - Terminal Edition
REM Compatibile con Windows CMD e PowerShell

echo ===================================
echo BUCKSHOT ROULETTE - TERMINAL SETUP
echo ===================================
echo.

REM Check Python version
echo Controllo versione Python...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Provo con python3...
    python3 --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ ERRORE: Python non trovato!
        echo Installa Python 3.7+ da https://python.org
        echo Assicurati di aggiungere Python al PATH durante l'installazione
        pause
        exit /b 1
    ) else (
        set PYTHON_CMD=python3
    )
) else (
    set PYTHON_CMD=python
)

for /f "tokens=*" %%i in ('%PYTHON_CMD% --version 2^>^&1') do set PYTHON_VERSION=%%i
echo ✅ Trovato: %PYTHON_VERSION%

REM Check pip
echo Controllo pip...
%PYTHON_CMD% -m pip --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ ERRORE: pip non trovato!
    pause
    exit /b 1
) else (
    echo ✅ pip trovato
)

REM Install dependencies
echo.
echo Installazione dipendenze...
echo 📦 Installazione colorama (colori cross-platform)...
%PYTHON_CMD% -m pip install colorama

echo 📦 Installazione keyboard (input avanzato - opzionale)...
%PYTHON_CMD% -m pip install keyboard >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  keyboard non installato (opzionale - alcune funzioni avanzate non disponibili)
) else (
    echo ✅ keyboard installato
)

echo.
echo ✅ INSTALLAZIONE COMPLETATA!
echo.
echo Per giocare:
echo   %PYTHON_CMD% buckshot_roulette.py
echo.
echo Requisiti:
echo   • Windows 10/11 con supporto UTF-8
echo   • Command Prompt, PowerShell o Windows Terminal
echo   • Risoluzione minima: 80x24 caratteri
echo   • Per la migliore esperienza: terminale full-screen
echo.
echo Compatibilità testata:
echo   ✅ Windows Command Prompt
echo   ✅ Windows PowerShell
echo   ✅ Windows Terminal
echo   ✅ Git Bash per Windows
echo.
echo Suggerimento per Windows:
echo   - Usa Windows Terminal per la migliore esperienza
echo   - Imposta codifica UTF-8: chcp 65001
echo.
pause