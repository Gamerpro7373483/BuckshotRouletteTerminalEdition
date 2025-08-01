#!/bin/bash
# Script per creare un package distribuibile di BUCKSHOT ROULETTE Terminal

PACKAGE_NAME="buckshot-roulette-terminal"
VERSION="1.0.0"
BUILD_DIR="build"

echo "📦 Creazione package $PACKAGE_NAME v$VERSION"
echo "=============================================="

# Pulisci build precedente
rm -rf $BUILD_DIR
mkdir -p $BUILD_DIR/$PACKAGE_NAME

# Copia file necessari
echo "Copiando file..."
cp buckshot_roulette.py $BUILD_DIR/$PACKAGE_NAME/
cp install.sh $BUILD_DIR/$PACKAGE_NAME/
cp install.bat $BUILD_DIR/$PACKAGE_NAME/
cp play.sh $BUILD_DIR/$PACKAGE_NAME/
cp play.bat $BUILD_DIR/$PACKAGE_NAME/
cp TERMINAL_README.md $BUILD_DIR/$PACKAGE_NAME/README.md

# Rendi eseguibili gli script
chmod +x $BUILD_DIR/$PACKAGE_NAME/install.sh
chmod +x $BUILD_DIR/$PACKAGE_NAME/play.sh

# Crea requirements.txt
echo "colorama>=0.4.0" > $BUILD_DIR/$PACKAGE_NAME/requirements.txt
echo "keyboard>=1.13.0  # Optional" >> $BUILD_DIR/$PACKAGE_NAME/requirements.txt

# Crea file version
echo $VERSION > $BUILD_DIR/$PACKAGE_NAME/VERSION

# Crea archivio ZIP
cd $BUILD_DIR
zip -r ${PACKAGE_NAME}-${VERSION}.zip $PACKAGE_NAME/
cd ..

echo ""
echo "✅ Package creato: $BUILD_DIR/${PACKAGE_NAME}-${VERSION}.zip"
echo ""
echo "Contenuto del package:"
echo "  📄 buckshot_roulette.py    - Gioco principale"
echo "  🔧 install.sh/bat         - Script di installazione"
echo "  🚀 play.sh/bat            - Launcher rapido"
echo "  📖 README.md             - Documentazione completa"
echo "  📋 requirements.txt      - Dipendenze Python"
echo "  🏷️  VERSION               - Numero versione"
echo ""
echo "🎯 Dimensione package: $(du -h $BUILD_DIR/${PACKAGE_NAME}-${VERSION}.zip | cut -f1)"

# Mostra istruzioni per l'utente finale
echo ""
echo "📋 ISTRUZIONI PER L'UTENTE FINALE:"
echo "=================================="
echo "1. Scarica e estrai: ${PACKAGE_NAME}-${VERSION}.zip"
echo "2. Apri terminale nella cartella estratta"
echo "3. Windows: esegui 'install.bat' poi 'play.bat'"
echo "4. Linux/Mac: esegui './install.sh' poi './play.sh'"
echo ""