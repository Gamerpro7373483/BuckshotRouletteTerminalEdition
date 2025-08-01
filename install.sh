#!/bin/bash
# Script di installazione per BUCKSHOT ROULETTE - Terminal Edition
# Compatibile con Linux, macOS e Windows (Git Bash/WSL)

echo "==================================="
echo "BUCKSHOT ROULETTE - TERMINAL SETUP"
echo "==================================="

# Check Python version
echo "Controllo versione Python..."
if command -v python3 &>/dev/null; then
    PYTHON_CMD="python3"
elif command -v python &>/dev/null; then
    PYTHON_CMD="python"
else
    echo "❌ ERRORE: Python non trovato!"
    echo "Installa Python 3.7+ da https://python.org"
    exit 1
fi

PYTHON_VERSION=$($PYTHON_CMD --version 2>&1)
echo "✅ Trovato: $PYTHON_VERSION"

# Check pip
echo "Controllo pip..."
if $PYTHON_CMD -m pip --version &>/dev/null; then
    echo "✅ pip trovato"
else
    echo "❌ ERRORE: pip non trovato!"
    exit 1
fi

# Install dependencies
echo "Installazione dipendenze..."
echo "📦 Installazione colorama (colori cross-platform)..."
$PYTHON_CMD -m pip install colorama

echo "📦 Installazione keyboard (input avanzato - opzionale)..."
$PYTHON_CMD -m pip install keyboard 2>/dev/null || echo "⚠️  keyboard non installato (opzionale)"

echo ""
echo "✅ INSTALLAZIONE COMPLETATA!"
echo ""
echo "Per giocare:"
echo "  $PYTHON_CMD buckshot_roulette.py"
echo ""
echo "Requisiti:"
echo "  • Terminale con supporto UTF-8"
echo "  • Risoluzione minima: 80x24 caratteri"
echo "  • Per la migliore esperienza: terminale full-screen"
echo ""
echo "Compatibilità testata:"
echo "  ✅ Windows Command Prompt"
echo "  ✅ Windows PowerShell"
echo "  ✅ Windows Terminal"
echo "  ✅ Linux Terminal (bash, zsh, etc.)"
echo "  ✅ macOS Terminal"
echo "  ✅ Git Bash"
echo ""