#!/bin/bash
# Launcher rapido per BUCKSHOT ROULETTE - Terminal Edition

echo "🔫 BUCKSHOT ROULETTE - Terminal Edition"
echo "======================================="

# Check se i file esistono
if [ ! -f "buckshot_roulette.py" ]; then
    echo "❌ ERRORE: buckshot_roulette.py non trovato!"
    echo "Assicurati di essere nella directory corretta."
    exit 1
fi

# Verifica Python
if command -v python3 &>/dev/null; then
    PYTHON_CMD="python3"
elif command -v python &>/dev/null; then
    PYTHON_CMD="python"
else
    echo "❌ ERRORE: Python non trovato!"
    echo "Installa Python 3.7+ e riprova."
    exit 1
fi

# Verifica dipendenze
echo "Controllo dipendenze..."
$PYTHON_CMD -c "import colorama" 2>/dev/null || {
    echo "⚠️  colorama non trovato. Installazione..."
    $PYTHON_CMD -m pip install colorama
}

# Imposta terminale per la migliore esperienza
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    export LANG=en_US.UTF-8
    export LC_ALL=en_US.UTF-8
elif [[ "$OSTYPE" == "darwin"* ]]; then
    export LANG=en_US.UTF-8
fi

# Avvia il gioco
echo "🚀 Avvio del gioco..."
echo ""
$PYTHON_CMD buckshot_roulette.py

echo ""
echo "Grazie per aver giocato! 🎮"