@echo off
REM Launcher rapido per BUCKSHOT ROULETTE - Terminal Edition

echo 🔫 BUCKSHOT ROULETTE - Terminal Edition
echo =======================================

REM Check se i file esistono
if not exist "buckshot_roulette.py" (
    echo ❌ ERRORE: buckshot_roulette.py non trovato!
    echo Assicurati di essere nella directory corretta.
    pause
    exit /b 1
)

REM Verifica Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    python3 --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ ERRORE: Python non trovato!
        echo Installa Python 3.7+ e riprova.
        pause
        exit /b 1
    ) else (
        set PYTHON_CMD=python3
    )
) else (
    set PYTHON_CMD=python
)

REM Verifica dipendenze
echo Controllo dipendenze...
%PYTHON_CMD% -c "import colorama" >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  colorama non trovato. Installazione...
    %PYTHON_CMD% -m pip install colorama
)

REM Imposta codifica UTF-8 per Windows
chcp 65001 >nul 2>&1

REM Avvia il gioco
echo 🚀 Avvio del gioco...
echo.
%PYTHON_CMD% buckshot_roulette.py

echo.
echo Grazie per aver giocato! 🎮
pause